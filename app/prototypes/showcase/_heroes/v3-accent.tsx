"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

import { bagShape, clamp01, ease, type FaceData, faceShape, graphShape, mulberry32, resolveGlyph, type Shape, tokenRgb } from "./v3-shapes";

const glyphParam = () => resolveGlyph(new URLSearchParams(window.location.search).get("glyph"));

/*
 * The small dot accents beside the two sections after hero 3.
 * Wide screens with motion: one cloud in a sticky side column follows the reader through both
 * sections. It arrives as a small copy of the face, becomes a bag as the commerce section comes
 * in and an agent graph as the agents section comes in, then scrolls away with them.
 * Narrow screens, or reduced motion: no following; each section shows its own small shape.
 */

export type AccentShape = "face" | "bag" | "graph";

const DOTS = 420;
const FOLLOW = "(min-width: 40.01rem) and (prefers-reduced-motion: no-preference)";

function useMedia(query: string) {
	return useSyncExternalStore(
		(onChange) => {
			const mql = window.matchMedia(query);
			mql.addEventListener("change", onChange);
			return () => mql.removeEventListener("change", onChange);
		},
		() => window.matchMedia(query).matches,
		() => false,
	);
}

let faceData: Promise<FaceData> | null = null;
const loadFace = () => {
	faceData ??= import("./v3-face.json").then((mod) => (mod.default ?? mod) as FaceData);
	return faceData;
};

function scatter(n: number, rand: () => number): Shape {
	const xy = new Float32Array(n * 2);
	for (let i = 0; i < n; i++) {
		const a = rand() * Math.PI * 2;
		const d = 0.6 + rand() * 0.9;
		xy[i * 2] = Math.cos(a) * d;
		xy[i * 2 + 1] = Math.sin(a) * d;
	}
	return { xy };
}

type Dots = { setStage: (stage: number) => void; destroy: () => void };

/**
 * Draws n dots that morph between shapes[0..]; setStage eases toward a shape, passing through
 * the ones between. Pauses when its box is off screen; with reduced motion, draws one still frame.
 */
function runDots(box: HTMLElement, canvas: HTMLCanvasElement, shapes: Shape[], stage: number, reduce: boolean): Dots {
	const ctx = canvas.getContext("2d");
	if (!ctx) return { setStage: () => {}, destroy: () => {} };
	const n = shapes[0].xy.length / 2;
	const rand = mulberry32(19);
	// Lower contrast than the hero: body ink at half strength, a few accent dots.
	const ink = tokenRgb(box, "--color-ink");
	const accent = tokenRgb(box, "--color-accent");
	const colours = [`rgb(${ink.join(" ")})`, `rgb(${accent.join(" ")})`];
	const alphas = [0.5, 0.75];

	const group = new Uint8Array(n);
	const stagger = new Float32Array(n);
	const swirl = new Float32Array(n * 2);
	const drift = new Float32Array(n * 2);
	for (let i = 0; i < n; i++) {
		group[i] = rand() < 0.08 ? 1 : 0;
		stagger[i] = rand();
		const a = rand() * Math.PI * 2;
		const m = 0.06 + rand() * 0.16;
		swirl[i * 2] = Math.cos(a) * m;
		swirl[i * 2 + 1] = Math.sin(a) * m;
		drift[i * 2] = rand() * Math.PI * 2;
		drift[i * 2 + 1] = 0.5 + rand() * 0.6;
	}

	const last = shapes.length - 1;
	let morph = stage;
	let target = stage;
	const pos = new Float32Array(shapes[stage].xy);

	let w = 0;
	let h = 0;
	let dpr = 1;
	let raf = 0;
	let prev = 0;
	let visible = false;

	const scale = () => (Math.min(w, h) / 2) * 0.9;
	const draw = () => {
		ctx.setTransform(1, 0, 0, 1, 0, 0);
		ctx.clearRect(0, 0, canvas.width, canvas.height);
		const s = scale() * dpr;
		const cx = (w / 2) * dpr;
		const cy = (h / 2) * dpr;
		const r = Math.min(1.4, Math.max(0.85, scale() / 95)) * dpr;
		for (let g = 0; g < 2; g++) {
			ctx.fillStyle = colours[g];
			ctx.globalAlpha = alphas[g];
			ctx.beginPath();
			for (let i = 0; i < n; i++) {
				if (group[i] !== g) continue;
				const x = cx + pos[i * 2] * s;
				const y = cy + pos[i * 2 + 1] * s;
				ctx.moveTo(x + r, y);
				ctx.arc(x, y, r, 0, Math.PI * 2);
			}
			ctx.fill();
		}
		ctx.globalAlpha = 1;
	};

	const step = (dt: number, time: number) => {
		// The morph itself moves at a steady pace, so a fast scroll still shows each shape pass.
		const pace = 0.9 * dt;
		morph = morph < target ? Math.min(target, morph + pace) : Math.max(target, morph - pace);
		const seg = Math.min(last - 1, Math.max(0, Math.floor(morph)));
		const f = last === 0 ? 0 : morph - seg;
		const from = shapes[seg].xy;
		const to = shapes[Math.min(last, seg + 1)].xy;
		const t = time / 1000;
		const k = 1 - Math.exp(-dt * 7);
		for (let i = 0; i < n; i++) {
			const fi = ease(clamp01((f - stagger[i] * 0.3) / 0.7));
			const bend = Math.sin(fi * Math.PI);
			let tx = from[i * 2] + (to[i * 2] - from[i * 2]) * fi + swirl[i * 2] * bend;
			let ty = from[i * 2 + 1] + (to[i * 2 + 1] - from[i * 2 + 1]) * fi + swirl[i * 2 + 1] * bend;
			// A slow shared swell plus a tiny wander per dot: alive, never busy.
			tx += 0.01 * Math.sin(t * 0.5 + ty * 2.6) + 0.004 * Math.sin(t * drift[i * 2 + 1] + drift[i * 2]);
			ty += 0.01 * Math.cos(t * 0.42 + tx * 2.3) + 0.004 * Math.cos(t * drift[i * 2 + 1] * 0.8 + drift[i * 2]);
			pos[i * 2] += (tx - pos[i * 2]) * k;
			pos[i * 2 + 1] += (ty - pos[i * 2 + 1]) * k;
		}
	};

	const frame = (time: number) => {
		raf = 0;
		const dt = prev ? Math.min(0.05, (time - prev) / 1000) : 1 / 60;
		prev = time;
		step(dt, time);
		draw();
		// Faded out (data-shape none) counts as off screen.
		if (visible && !document.hidden && box.dataset.shape !== "none") raf = requestAnimationFrame(frame);
		else prev = 0;
	};
	const kick = () => {
		if (!reduce && !raf && visible && !document.hidden && box.dataset.shape !== "none") raf = requestAnimationFrame(frame);
	};

	const resize = () => {
		const rect = box.getBoundingClientRect();
		dpr = Math.min(window.devicePixelRatio || 1, 2);
		w = rect.width;
		h = rect.height;
		canvas.width = Math.max(1, Math.round(w * dpr));
		canvas.height = Math.max(1, Math.round(h * dpr));
		draw();
	};
	const ro = new ResizeObserver(resize);
	ro.observe(box);
	resize();

	const io = new IntersectionObserver(([entry]) => {
		visible = entry.isIntersecting;
		if (visible) kick();
		else if (raf) {
			cancelAnimationFrame(raf);
			raf = 0;
			prev = 0;
		}
	});
	io.observe(box);
	const onVisibility = () => {
		if (!document.hidden) kick();
	};
	document.addEventListener("visibilitychange", onVisibility);

	return {
		setStage(next) {
			target = Math.max(0, Math.min(last, next));
			if (reduce) {
				morph = target;
				pos.set(shapes[target].xy);
				draw();
			} else kick();
		},
		destroy() {
			cancelAnimationFrame(raf);
			ro.disconnect();
			io.disconnect();
			document.removeEventListener("visibilitychange", onVisibility);
		},
	};
}

const FOLLOW_SHAPES: AccentShape[] = ["face", "bag", "graph"];

/**
 * The follower: a sticky box in the side column of `.focus`. Each `[data-accent-at]` marker it
 * passes (a section's top reaching a third of the way up the screen) moves it one shape on.
 */
export function FocusFollower() {
	const boxRef = useRef<HTMLDivElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const active = useMedia(FOLLOW);

	useEffect(() => {
		const box = boxRef.current;
		const canvas = canvasRef.current;
		const wrap = box?.closest(".focus");
		if (!active || !box || !canvas || !wrap) return;
		let dots: Dots | null = null;
		const observers: IntersectionObserver[] = [];
		let cancelled = false;

		loadFace().then((face) => {
			if (cancelled) return;
			const rand = mulberry32(7);
			const glyph = glyphParam();
			box.dataset.glyph = String(glyph);
			const shapes = [faceShape(face.dark.mobile, rand, DOTS), bagShape(DOTS, rand), graphShape(DOTS, rand, glyph)];
			const markers = Array.from(wrap.querySelectorAll<HTMLElement>("[data-accent-at]"));
			const end = wrap.querySelector<HTMLElement>("[data-accent-end]");
			const above = (el: Element, at: number) => el.getBoundingClientRect().top < window.innerHeight * at;
			const stageNow = () => markers.filter((m) => above(m, 0.65)).length;
			const apply = () => {
				const stage = stageNow();
				// Once the agents section is mostly read, the accent fades out and stays behind.
				const done = end !== null && above(end, 0.4);
				box.dataset.shape = done ? "none" : FOLLOW_SHAPES[stage];
				dots?.setStage(stage);
			};
			dots = runDots(box, canvas, shapes, stageNow(), false);
			apply();
			const stages = new IntersectionObserver(apply, { rootMargin: "0px 0px -35% 0px" });
			for (const m of markers) stages.observe(m);
			const settle = new IntersectionObserver(apply, { rootMargin: "0px 0px -60% 0px" });
			if (end) settle.observe(end);
			observers.push(stages, settle);
		});

		return () => {
			cancelled = true;
			for (const io of observers) io.disconnect();
			dots?.destroy();
		};
	}, [active]);

	return (
		<div className="focus__rail" aria-hidden="true">
			<div className="container focus__railgrid">
				<div className="focus__stick" ref={boxRef} data-shape="face">
					<canvas className="focus__canvas" ref={canvasRef} />
				</div>
			</div>
		</div>
	);
}

/** One section's own small shape: narrow screens and reduced motion. Gathers once as it comes into view. */
export function FocusMark({ shape }: { shape: Exclude<AccentShape, "face"> }) {
	const boxRef = useRef<HTMLDivElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const follow = useMedia(FOLLOW);

	useEffect(() => {
		const box = boxRef.current;
		const canvas = canvasRef.current;
		if (follow || !box || !canvas) return;
		const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		const rand = mulberry32(shape === "bag" ? 3 : 5);
		const n = 300;
		const glyph = glyphParam();
		if (shape === "graph") box.dataset.glyph = String(glyph);
		const target = shape === "bag" ? bagShape(n, rand) : graphShape(n, rand, glyph);
		const dots = runDots(box, canvas, [scatter(n, rand), target], reduce ? 1 : 0, reduce);
		const io = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return;
				dots.setStage(1);
				io.disconnect();
			},
			{ rootMargin: "0px 0px -15% 0px" },
		);
		io.observe(box);
		return () => {
			io.disconnect();
			dots.destroy();
		};
	}, [follow, shape]);

	return (
		<div className="focus__mark" ref={boxRef} data-shape={shape} aria-hidden="true">
			<canvas className="focus__canvas" ref={canvasRef} />
		</div>
	);
}
