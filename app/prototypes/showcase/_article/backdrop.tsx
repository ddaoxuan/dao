"use client";

import { useEffect, useRef, useState } from "react";

import { mulberry32, tokenRgb } from "../_hero/shapes";

/**
 * Prototype: ?bg= picks the particles behind notes and project pages, in the hero's language:
 * small quiet dots with a few in the accent, parting around the pointer, never over the text.
 * Remove the losers once one is picked.
 */
export const BACKDROPS = [
	["0", "plain"],
	["1", "drift"],
	["2", "flow"],
	["3", "stipple"],
	["4", "depth"],
] as const;
type Backdrop = (typeof BACKDROPS)[number][0];
type Mode = Exclude<Backdrop, "0">;

/** Pixels of air kept clear on each side of the reading column before dots start to show. */
const PAD = 28;
/** Below this the text fills the screen and there are no margins to fill, so nothing is drawn at all. */
const WIDE = "(min-width: 60rem)";
const REACH = 120;

const smooth = (a: number, b: number, x: number) => {
	const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
	return t * t * (3 - 2 * t);
};
const wrap = (v: number, max: number) => ((v % max) + max) % max;

function run(canvas: HTMLCanvasElement, mode: Mode, ink: string, signal: string, column: () => [number, number], keepClear: () => DOMRect | null) {
	const ctx = canvas.getContext("2d");
	if (!ctx) return () => {};
	const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	const rand = mulberry32(11);
	let w = 0;
	let h = 0;
	let n = 0;
	// Per dot: where it lives (x, and y on a strip one screen tall that scrolls past), its drift,
	// how far the pointer has pushed it, its depth, size and colour.
	let x = new Float32Array(0);
	let y = new Float32Array(0);
	let phase = new Float32Array(0);
	let ox = new Float32Array(0);
	let oy = new Float32Array(0);
	let depth = new Float32Array(0);
	let size = new Float32Array(0);
	let warm = new Uint8Array(0);
	let mx = -9999;
	let my = -9999;
	let raf = 0;
	let last = 0;

	/** How much a dot at screen x shows: nothing over the text, fading in beside it, full in the margins. */
	const shows = (px: number) => {
		const [left, right] = column();
		const out = px < left ? left - px : px > right ? px - right : -1;
		return out < 0 ? 0 : smooth(PAD, PAD + (mode === "3" ? 420 : 180), out);
	};

	const seed = () => {
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		w = canvas.clientWidth;
		h = canvas.clientHeight;
		canvas.width = Math.round(w * dpr);
		canvas.height = Math.round(h * dpr);
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		const per = { "1": 2600, "2": 1500, "3": 420, "4": 2000 }[mode];
		const want = Math.round((w * h) / per);
		const xs: number[] = [];
		for (let tries = 0; xs.length < want * 2 && tries < want * 40; tries++) {
			const px = rand() * w;
			// The stipple thickens towards the page edges, like the shading in the portrait.
			const keep = mode === "3" ? shows(px) ** 1.6 : shows(px) > 0.02 ? 1 : 0;
			if (rand() < keep) xs.push(px, rand() * h);
		}
		n = xs.length / 2;
		x = new Float32Array(n);
		y = new Float32Array(n);
		phase = new Float32Array(n);
		ox = new Float32Array(n);
		oy = new Float32Array(n);
		depth = new Float32Array(n);
		size = new Float32Array(n);
		warm = new Uint8Array(n);
		for (let i = 0; i < n; i++) {
			x[i] = xs[i * 2];
			y[i] = xs[i * 2 + 1];
			phase[i] = rand() * Math.PI * 2;
			depth[i] = mode === "4" ? 0.25 + rand() * 0.75 : 1;
			size[i] = mode === "3" ? 0.7 + rand() * 0.5 : mode === "4" ? 0.6 + depth[i] * 1.5 : 0.8 + rand() * 0.7;
			warm[i] = rand() < 0.06 ? 1 : 0;
		}
	};

	const frame = (now: number) => {
		raf = 0;
		const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
		last = now;
		const t = now / 1000;
		const scroll = window.scrollY;
		// Drift and flow ride the page a little slower than the text; the stipple is pinned to it; depth layers it.
		const parallax = { "1": 0.35, "2": 0.5, "3": 1, "4": 1 }[mode];
		const ease = still ? 1 : 1 - Math.exp(-dt * 6);
		// Boxes of text beside the column (the On this page list) stay clear too.
		const clear = keepClear();
		const sx = new Float32Array(n);
		const sy = new Float32Array(n);
		const alpha = new Float32Array(n);
		for (let i = 0; i < n; i++) {
			if (dt > 0 && !still) {
				if (mode === "1") {
					x[i] += Math.sin(t * 0.21 + phase[i]) * 6 * dt;
					y[i] += (Math.cos(t * 0.17 + phase[i] * 1.3) * 5 - 2) * dt;
				} else if (mode === "2") {
					const a = Math.sin(x[i] * 0.0042 + t * 0.06) + Math.cos(y[i] * 0.0051 - t * 0.04) * 1.4;
					x[i] += Math.cos(a) * 16 * dt;
					y[i] += Math.sin(a) * 16 * dt;
				} else {
					x[i] += Math.sin(t * 0.5 + phase[i]) * 0.6 * dt;
					y[i] += Math.cos(t * 0.4 + phase[i]) * 0.6 * dt;
				}
				x[i] = wrap(x[i], w);
			}
			const px = x[i];
			const py = wrap(y[i] - scroll * parallax * depth[i], h + 40) - 20;
			// The pointer parts them, as it parts the face in the hero.
			let tx = 0;
			let ty = 0;
			const dx = px - mx;
			const dy = py - my;
			const d = Math.hypot(dx, dy);
			if (d < REACH && d > 0.01) {
				const k = (1 - d / REACH) ** 2 * 34;
				tx = (dx / d) * k;
				ty = (dy / d) * k;
			}
			ox[i] += (tx - ox[i]) * ease;
			oy[i] += (ty - oy[i]) * ease;
			sx[i] = px + ox[i];
			sy[i] = py + oy[i];
			alpha[i] = clear && px > clear.left - 20 && px < clear.right + 20 && py > clear.top - 20 && py < clear.bottom + 20 ? 0 : shows(px);
		}
		ctx.clearRect(0, 0, w, h);
		for (let pass = 0; pass < 2; pass++) {
			ctx.fillStyle = pass ? signal : ink;
			// Three strengths, so the dots fade in beside the text without a fill per dot.
			for (const [from, to, strength] of [[0.02, 0.45, 0.35], [0.45, 0.85, 0.7], [0.85, 2, 1]]) {
				ctx.globalAlpha = strength * (pass ? 0.9 : 0.75);
				ctx.beginPath();
				for (let i = 0; i < n; i++) {
					if (warm[i] !== pass || alpha[i] < from || alpha[i] >= to) continue;
					const r = size[i] * (pass ? 1.25 : 1);
					ctx.moveTo(sx[i] + r, sy[i]);
					ctx.arc(sx[i], sy[i], r, 0, Math.PI * 2);
				}
				ctx.fill();
			}
		}
		ctx.globalAlpha = 1;
		if (!still && !document.hidden) raf = requestAnimationFrame(frame);
	};
	const ask = () => {
		if (!raf) raf = requestAnimationFrame(frame);
	};
	const onMove = (e: PointerEvent) => {
		if (e.pointerType !== "mouse") return;
		mx = e.clientX;
		my = e.clientY;
		ask();
	};
	const onLeave = () => {
		mx = my = -9999;
		ask();
	};
	const onResize = () => {
		seed();
		ask();
	};
	const onVisible = () => {
		last = 0;
		ask();
	};
	seed();
	ask();
	window.addEventListener("resize", onResize);
	window.addEventListener("scroll", ask, { passive: true });
	window.addEventListener("pointermove", onMove, { passive: true });
	document.documentElement.addEventListener("pointerleave", onLeave);
	document.addEventListener("visibilitychange", onVisible);
	return () => {
		cancelAnimationFrame(raf);
		window.removeEventListener("resize", onResize);
		window.removeEventListener("scroll", ask);
		window.removeEventListener("pointermove", onMove);
		document.documentElement.removeEventListener("pointerleave", onLeave);
		document.removeEventListener("visibilitychange", onVisible);
	};
}

export function Backdrop() {
	const boxRef = useRef<HTMLDivElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const [bg, setBg] = useState<Backdrop>("0");
	const [wide, setWide] = useState(false);

	useEffect(() => {
		const given = new URLSearchParams(window.location.search).get("bg");
		const found = BACKDROPS.find(([id]) => id === given);
		if (found) setBg(found[0]);
		const mql = window.matchMedia(WIDE);
		const onChange = () => setWide(mql.matches);
		onChange();
		mql.addEventListener("change", onChange);
		return () => mql.removeEventListener("change", onChange);
	}, []);

	useEffect(() => {
		const box = boxRef.current;
		const canvas = canvasRef.current;
		const article = box?.closest(".article");
		if (bg === "0" || !wide || !box || !canvas || !article) return;
		const rgb = (name: string) => `rgb(${tokenRgb(box, name).join(" ")})`;
		// The text column: the body, or the head above it while the body is not yet on screen.
		const column = (): [number, number] => {
			const body = article.querySelector(".article__body") ?? article.querySelector(".article__head");
			const r = body?.getBoundingClientRect();
			return r ? [r.left, r.right] : [0, 0];
		};
		const rail = () => article.querySelector(".toc")?.getBoundingClientRect() ?? null;
		return run(canvas, bg, rgb("--color-quiet"), rgb("--color-accent"), column, rail);
	}, [bg, wide]);

	// No canvas, no loop and no listeners on phones and small tablets.
	if (bg === "0" || !wide) return null;
	return (
		<div className="backdrop" data-bg={bg} ref={boxRef} aria-hidden="true">
			<canvas className="backdrop__canvas" ref={canvasRef} />
		</div>
	);
}
