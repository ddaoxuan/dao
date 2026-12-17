"use client";

import { useEffect, useRef } from "react";

import { clamp01, mulberry32, tokenRgb } from "../../_hero/shapes";
import { LENS_FRAGMENT, LENS_VERTEX, POINT_FRAGMENT, POINT_VERTEX, program } from "./gl";

export type PictureName = "kayak" | "robot" | "wok" | "plot" | "globe";

/** A sampled picture (stipple.mjs): box and shot are x, y, width, height on the screenshot; radius is the smallest and largest dot in box units. */
type Picture = { box: number[]; count: number; radius: number[]; shot?: number[]; dots: string };

const PICTURES: Record<PictureName, () => Promise<{ default: Picture }>> = {
	kayak: () => import("./kayak.json"),
	robot: () => import("./robot.json"),
	wok: () => import("./wok.json"),
	plot: () => import("./plot.json"),
	globe: () => import("./globe.json"),
};

/** Seconds for the dots to gather, and the pixel sizes of every screenshot sampled from. */
const GATHER = 2.1;
const SHOT = [2160, 1350];
/** The turn of the globe and the rock of the boat, in radians. */
const TURN = 0.2;
const ROCK = 0.012;

type Dots = { pos: Float32Array; meta: Float32Array; seed: Float32Array };

function decode(picture: Picture): Dots {
	const raw = atob(picture.dots);
	const n = picture.count;
	const rand = mulberry32(7);
	const pos = new Float32Array(n * 2);
	const meta = new Float32Array(n * 3);
	const seed = new Float32Array(n * 4);
	for (let i = 0; i < n; i++) {
		const [a, b, c, d] = [0, 1, 2, 3].map((k) => raw.charCodeAt(i * 4 + k));
		pos[i * 2] = ((a << 4) | (b >> 4)) / 4095;
		pos[i * 2 + 1] = (((b & 15) << 8) | c) / 4095;
		meta[i * 3] = (d & 15) / 15;
		meta[i * 3 + 1] = (d >> 4) & 1;
		meta[i * 3 + 2] = (d >> 5) & 3;
		for (let k = 0; k < 4; k++) seed[i * 4 + k] = rand();
	}
	return { pos, meta, seed };
}

/**
 * One project's picture in dots. The dots hang loose until the picture scrolls in, gather into it,
 * then drift a little. A mouse parts them, and the real screenshot shows through the opening, in
 * register with the dots that were sampled from it; hovering or focusing the project's name opens
 * the same window on the middle of the picture. `.b1__pic` is an empty box: CSS alone says where
 * the picture sits, and the canvas covers the whole scene so dots can fly in from outside it.
 */
export function DotPicture({ name, shot, focus }: { name: PictureName; shot: string; focus: [number, number] }) {
	const fieldRef = useRef<HTMLDivElement>(null);
	const picRef = useRef<HTMLDivElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const [focusX, focusY] = focus;

	useEffect(() => {
		let cancelled = false;
		let teardown = () => {};
		PICTURES[name]().then((mod) => {
			const [field, pic, canvas] = [fieldRef.current, picRef.current, canvasRef.current];
			if (cancelled || !field || !pic || !canvas) return;
			teardown = start({ name, picture: mod.default, shot, focus: [focusX, focusY], field, pic, canvas });
		});
		return () => {
			cancelled = true;
			teardown();
		};
	}, [name, shot, focusX, focusY]);

	return (
		<div className="b1__field" ref={fieldRef} aria-hidden="true">
			<div className="b1__pic" ref={picRef} />
			<canvas className="b1__canvas" ref={canvasRef} />
		</div>
	);
}

type Stage = { name: PictureName; picture: Picture; shot: string; focus: [number, number]; field: HTMLElement; pic: HTMLElement; canvas: HTMLCanvasElement };

function start({ name, picture, shot, focus, field, pic, canvas }: Stage): () => void {
	const dots = decode(picture);
	const ink = tokenRgb(field, "--color-night-ink");
	const warm = tokenRgb(field, "--dot");
	const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

	// Where things are, in CSS pixels on the canvas.
	let [w, h, dpr] = [0, 0, 1];
	let rect = [0, 0, 1, 1];
	let words = [0, 0, 0, 0]; // left, top, right, bottom
	const text = field.parentElement?.querySelector(".b1__text");
	const measure = () => {
		const a = field.getBoundingClientRect();
		const b = pic.getBoundingClientRect();
		[w, h] = [a.width, a.height];
		rect = [b.left - a.left, b.top - a.top, b.width, b.height];
		const t = text?.getBoundingClientRect();
		if (t) words = [t.left - a.left, t.top - a.top, t.right - a.left, t.bottom - a.top];
		dpr = Math.min(window.devicePixelRatio || 1, w < 700 ? 3 : 2);
		canvas.width = Math.round(w * dpr);
		canvas.height = Math.round(h * dpr);
	};

	const gl = canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true });
	if (!gl) return still(canvas, dots, picture, () => (measure(), { rect, dpr }), ink, warm, field);

	const points = program(gl, POINT_VERTEX, POINT_FRAGMENT);
	const lens = program(gl, LENS_VERTEX, LENS_FRAGMENT);
	if (!points || !lens) return () => {};

	const buffers = ([["a_pos", dots.pos, 2], ["a_meta", dots.meta, 3], ["a_seed", dots.seed, 4]] as const).map(([attribute, data, size]) => {
		const buffer = gl.createBuffer();
		gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
		gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
		return { buffer, size, at: gl.getAttribLocation(points.handle, attribute) };
	});
	const quad = gl.createBuffer();
	gl.bindBuffer(gl.ARRAY_BUFFER, quad);
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
	const quadAt = gl.getAttribLocation(lens.handle, "a_corner");
	gl.enable(gl.BLEND);
	gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

	// The screenshot is fetched the first time someone reaches for the picture.
	let texture: WebGLTexture | null = null;
	let asked = false;
	const askForShot = () => {
		if (asked) return;
		asked = true;
		const img = new Image();
		img.decoding = "async";
		img.onload = () => {
			texture = gl.createTexture();
			gl.bindTexture(gl.TEXTURE_2D, texture);
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
			gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
		};
		img.src = shot;
	};

	let gather = reduce ? 1 : 0;
	let open = 0; // how far the window in the dots is open
	let openTarget = 0;
	let named = false; // the project's name is hovered or focused
	let [mx, my] = [0, 0]; // the window's centre
	let [lookX, lookY, lookTX, lookTY] = [0, 0, 0, 0];
	let calm = 1; // the picture's own sway, stilled while the window is open so the screenshot lines up
	let clock = 0;

	const windowSize = () => Math.min(name === "globe" ? 230 : 180, Math.max(76, Math.min(rect[2], rect[3]) * 0.23));
	/** Puts the window at a point, or as near as it fits without covering the words. */
	const aim = (x: number, y: number) => {
		const room = windowSize() + 8;
		const [left, top, right, bottom] = words;
		[mx, my] = [x, y];
		if (Math.hypot(Math.max(left - x, 0, x - right), Math.max(top - y, 0, y - bottom)) >= room) return;
		const [below, after, before] = [bottom + room - y, right + room - x, x - (left - room)];
		// Beside the words there may be no room on a phone, so only step sideways if it stays on the picture.
		if (after < below && x + after < rect[0] + rect[2]) mx = x + after;
		else if (before < below && x - before > rect[0]) mx = x - before;
		else my = y + below;
	};

	const draw = () => {
		gl.viewport(0, 0, canvas.width, canvas.height);
		gl.clearColor(0, 0, 0, 0);
		gl.clear(gl.COLOR_BUFFER_BIT);
		const scale = rect[2] / picture.box[2];
		const reach = windowSize();
		const shown = texture ? open : 0;

		if (shown > 0.004) {
			gl.useProgram(lens.handle);
			const [sx, sy, sw, sh] = picture.shot ?? picture.box;
			gl.uniform2f(lens.at("u_res"), w, h);
			gl.uniform1f(lens.at("u_dpr"), dpr);
			gl.uniform4f(lens.at("u_rect"), rect[0], rect[1], rect[2], rect[3]);
			gl.uniform4f(lens.at("u_shot"), sx / SHOT[0], sy / SHOT[1], sw / SHOT[0], sh / SHOT[1]);
			gl.uniform3f(lens.at("u_lens"), mx, my, reach * shown);
			gl.bindTexture(gl.TEXTURE_2D, texture);
			gl.bindBuffer(gl.ARRAY_BUFFER, quad);
			gl.enableVertexAttribArray(quadAt);
			gl.vertexAttribPointer(quadAt, 2, gl.FLOAT, false, 0, 0);
			gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
		}

		gl.useProgram(points.handle);
		gl.uniform2f(points.at("u_res"), w, h);
		gl.uniform1f(points.at("u_dpr"), dpr);
		gl.uniform4f(points.at("u_rect"), rect[0], rect[1], rect[2], rect[3]);
		gl.uniform2f(points.at("u_radius"), picture.radius[0] * scale, picture.radius[1] * scale);
		gl.uniform4f(points.at("u_text"), words[0], words[1], words[2], words[3]);
		gl.uniform1f(points.at("u_gather"), gather);
		gl.uniform1f(points.at("u_time"), reduce ? 0 : clock);
		gl.uniform1f(points.at("u_still"), reduce ? 0 : 1);
		gl.uniform4f(points.at("u_lens"), mx, my, reach, open * (texture ? 1 : 0.45));
		gl.uniform3f(points.at("u_ink"), ink[0] / 255, ink[1] / 255, ink[2] / 255);
		gl.uniform3f(points.at("u_warm"), warm[0] / 255, warm[1] / 255, warm[2] / 255);
		gl.uniform1f(points.at("u_rock"), name === "kayak" && !reduce ? Math.sin(clock * 0.7) * ROCK * calm : 0);
		gl.uniform1f(points.at("u_globe"), name === "globe" ? picture.box[2] / (picture.box[2] - 16) : 0);
		gl.uniform2f(points.at("u_turn"), reduce ? 0 : (Math.sin(clock * 0.16) * TURN * 0.55 + lookX * TURN * 0.6) * calm, reduce ? 0 : lookY * TURN * 0.35 * calm);
		gl.uniform2f(points.at("u_look"), name === "robot" ? lookX * 0.055 : 0, name === "robot" ? lookY * 0.045 : 0);
		const blink = name === "robot" && !reduce ? Math.max(0, 1 - Math.abs(((clock + 1.4) % 5.2) - 0.14) / 0.14) : 0;
		gl.uniform1f(points.at("u_blink"), blink);
		for (const { buffer, size, at } of buffers) {
			gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
			gl.enableVertexAttribArray(at);
			gl.vertexAttribPointer(at, size, gl.FLOAT, false, 0, 0);
		}
		gl.drawArrays(gl.POINTS, 0, picture.count);
	};

	const resize = () => {
		measure();
		draw();
	};
	const ro = new ResizeObserver(resize);
	ro.observe(field);
	ro.observe(pic);
	resize();

	const cleanUp = () => {
		ro.disconnect();
		for (const { buffer } of buffers) gl.deleteBuffer(buffer);
		gl.deleteBuffer(quad);
		gl.deleteTexture(texture);
		gl.deleteProgram(points.handle);
		gl.deleteProgram(lens.handle);
	};
	if (reduce) return cleanUp;

	let raf = 0;
	let last = 0;
	let onScreen = false;
	let gathering = false;
	let wake = 0;

	const frame = (now: number) => {
		const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
		last = now;
		clock += dt;
		if (gathering && gather < 1) gather = Math.min(1, gather + dt / GATHER);
		const easeTo = (from: number, to: number, speed: number) => from + (to - from) * (1 - Math.exp(-dt * speed));
		open = easeTo(open, openTarget, openTarget > open ? 6 : 4.5);
		lookX = easeTo(lookX, lookTX, 3.2);
		lookY = easeTo(lookY, lookTY, 3.2);
		calm = easeTo(calm, openTarget > 0 ? 0 : 1, openTarget > 0 ? 7 : 1.5);
		draw();
		raf = onScreen ? requestAnimationFrame(frame) : 0;
	};
	const run = () => {
		if (raf || !onScreen || document.hidden) return;
		last = 0;
		raf = requestAnimationFrame(frame);
	};
	const rest = () => {
		cancelAnimationFrame(raf);
		raf = 0;
	};

	const seen = new IntersectionObserver(([entry]) => {
		onScreen = entry.isIntersecting;
		if (onScreen) return run();
		rest();
		// Left behind half gathered: it waits finished.
		if (gathering) gather = 1;
		open = openTarget = 0;
		draw();
	});
	seen.observe(field);
	const arrived = new IntersectionObserver(
		([entry]) => {
			if (entry.isIntersecting) gathering = true;
		},
		{ rootMargin: "0px 0px -22% 0px" },
	);
	arrived.observe(pic);

	const aimAtSubject = () => {
		aim(rect[0] + rect[2] * focus[0], rect[1] + rect[3] * focus[1]);
	};
	const onPointer = (event: PointerEvent) => {
		if (!onScreen) return;
		const a = field.getBoundingClientRect();
		const [x, y] = [event.clientX - a.left, event.clientY - a.top];
		if (event.pointerType === "mouse") {
			lookTX = Math.max(-1, Math.min(1, ((x - rect[0] - rect[2] / 2) / w) * 2.4));
			lookTY = Math.max(-1, Math.min(1, ((y - rect[1] - rect[3] * 0.66) / window.innerHeight) * 2.4));
		} else if (event.type !== "pointerdown") return;
		if (named) return;
		const overText = event.target instanceof Element && event.target.closest(".b1__text");
		const inside = !overText && x > rect[0] && x < rect[0] + rect[2] && y > rect[1] && y < rect[1] + rect[3] && y < h && !!(event.target instanceof Element && event.target.closest(".projects"));
		if (inside) {
			askForShot();
			aim(x, y);
			openTarget = 1;
			if (event.pointerType !== "mouse") {
				window.clearTimeout(wake);
				wake = window.setTimeout(() => (openTarget = 0), 2400);
			}
		} else openTarget = 0;
	};
	const onLeave = (event: PointerEvent) => {
		if (event.pointerType !== "mouse") return; // a lifted finger: the window closes on its own
		if (!named) openTarget = 0;
		lookTX = lookTY = 0;
	};
	const onName = () => {
		named = true;
		askForShot();
		aimAtSubject();
		openTarget = 1;
	};
	const offName = () => {
		named = false;
		openTarget = 0;
	};
	const onVisibility = () => (document.hidden ? rest() : run());
	const link = field.parentElement?.querySelector<HTMLElement>("h3 a");
	const nameEvents = [["pointerenter", onName], ["focus", onName], ["pointerleave", offName], ["blur", offName]] as const;
	for (const [type, listener] of nameEvents) link?.addEventListener(type, listener);
	window.addEventListener("pointermove", onPointer, { passive: true });
	window.addEventListener("pointerdown", onPointer, { passive: true });
	document.documentElement.addEventListener("pointerleave", onLeave);
	document.addEventListener("visibilitychange", onVisibility);

	return () => {
		rest();
		window.clearTimeout(wake);
		seen.disconnect();
		arrived.disconnect();
		for (const [type, listener] of nameEvents) link?.removeEventListener(type, listener);
		window.removeEventListener("pointermove", onPointer);
		window.removeEventListener("pointerdown", onPointer);
		document.documentElement.removeEventListener("pointerleave", onLeave);
		document.removeEventListener("visibilitychange", onVisibility);
		cleanUp();
	};
}

/** No WebGL: the finished picture, drawn once per size. */
function still(canvas: HTMLCanvasElement, dots: Dots, picture: Picture, measure: () => { rect: number[]; dpr: number }, ink: number[], warm: number[], field: HTMLElement) {
	const ctx = canvas.getContext("2d");
	if (!ctx) return () => {};
	const ro = new ResizeObserver(() => {
		const { rect, dpr } = measure();
		const scale = rect[2] / picture.box[2];
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		for (const tint of [0, 1]) {
			ctx.fillStyle = `rgb(${(tint ? warm : ink).join(" ")})`;
			ctx.beginPath();
			for (let i = 0; i < picture.count; i++) {
				if (dots.meta[i * 3 + 1] !== tint) continue;
				const r = Math.max(0.55, (picture.radius[0] + (picture.radius[1] - picture.radius[0]) * clamp01(dots.meta[i * 3])) * scale);
				const [x, y] = [rect[0] + dots.pos[i * 2] * rect[2], rect[1] + dots.pos[i * 2 + 1] * rect[3]];
				ctx.moveTo(x + r, y);
				ctx.arc(x, y, r, 0, Math.PI * 2);
			}
			ctx.fill();
		}
	});
	ro.observe(field);
	return () => ro.disconnect();
}
