"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

import { answerShape, bagShape, gaugeShape, graphShape, mulberry32, resolveGlyph, searchShape, type Shape, tokenRgb } from "./v3-shapes";

/*
 * The small dot shapes beside the home sections after the hero.
 * Wide screens with motion: one cloud in a sticky side column follows the reader down the
 * sections. It only ever shows a finished shape: when the reader crosses into the next section
 * it fades out, takes that section's shape while unseen, and fades back in. It never shows the
 * face or a half-way morph. After the last section it fades and stays behind.
 * Narrow screens, or reduced motion: no following; each section shows its own small, still shape.
 */

export type AccentShape = "graph" | "bag" | "search" | "answer" | "gauge";

const DOTS = 420;
const FOLLOW = "(min-width: 40.01rem) and (prefers-reduced-motion: no-preference)";
/** A section takes over once its top passes this far down the screen: the middle, where the follower sits. */
const LINE = 0.5;
/** Fade out, then in: seconds. */
const OUT = 0.14;
const IN = 0.24;

const glyphParam = () => resolveGlyph(new URLSearchParams(window.location.search).get("glyph"));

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

function shapeOf(name: AccentShape, n: number, seed: number, glyph: number): Shape {
	const rand = mulberry32(seed);
	switch (name) {
		case "bag":
			return bagShape(n, rand);
		case "search":
			return searchShape(n, rand);
		case "answer":
			return answerShape(n, rand);
		case "gauge":
			return gaugeShape(n, rand);
		default:
			return graphShape(n, rand, glyph);
	}
}

type Dots = { show: (name: AccentShape | "none") => void; destroy: () => void };

/**
 * Draws n dots as one finished shape at a time. show() fades the current shape out, swaps in the
 * next while nothing is visible, and fades it in. The box's data-drawn and data-alpha say what is on the canvas, and how strongly.
 * Pauses off screen; with `still`, draws once and never animates.
 */
function runDots(box: HTMLElement, canvas: HTMLCanvasElement, shapes: Map<AccentShape, Shape>, still: boolean): Dots {
	const ctx = canvas.getContext("2d");
	if (!ctx) return { show: () => {}, destroy: () => {} };
	const n = DOTS;
	const rand = mulberry32(19);
	// Lower contrast than the hero: body ink at half strength, a few accent dots.
	const ink = tokenRgb(box, "--color-ink");
	const accent = tokenRgb(box, "--color-accent");
	const colours = [`rgb(${ink.join(" ")})`, `rgb(${accent.join(" ")})`];
	const alphas = [0.5, 0.75];
	const group = new Uint8Array(n);
	const drift = new Float32Array(n * 2);
	for (let i = 0; i < n; i++) {
		group[i] = rand() < 0.08 ? 1 : 0;
		drift[i * 2] = rand() * Math.PI * 2;
		drift[i * 2 + 1] = 0.5 + rand() * 0.6;
	}

	let drawn: AccentShape | "none" = "none";
	let want: AccentShape | "none" = "none";
	let alpha = 0;
	let w = 0;
	let h = 0;
	let dpr = 1;
	let raf = 0;
	let prev = 0;
	let visible = false;

	const mark = () => {
		box.dataset.drawn = drawn;
		box.dataset.alpha = alpha.toFixed(2);
		box.dataset.settled = drawn === want && (drawn === "none" ? alpha === 0 : alpha === 1) ? "true" : "false";
	};

	const draw = (time: number) => {
		ctx.setTransform(1, 0, 0, 1, 0, 0);
		ctx.clearRect(0, 0, canvas.width, canvas.height);
		const shape = drawn === "none" ? null : shapes.get(drawn);
		if (!shape || alpha <= 0) return;
		const scale = (Math.min(w, h) / 2) * 0.9;
		const s = scale * dpr;
		const cx = (w / 2) * dpr;
		const cy = (h / 2) * dpr;
		const r = Math.min(1.4, Math.max(0.85, scale / 95)) * dpr;
		const t = still ? 0 : time / 1000;
		// A slight settle as it arrives: the finished shape at 96% that grows to full size.
		const grow = 0.96 + 0.04 * alpha;
		for (let g = 0; g < 2; g++) {
			ctx.fillStyle = colours[g];
			ctx.globalAlpha = alphas[g] * alpha;
			ctx.beginPath();
			for (let i = 0; i < n; i++) {
				if (group[i] !== g) continue;
				let x = shape.xy[i * 2];
				let y = shape.xy[i * 2 + 1];
				// A slow, tiny wander per dot: alive, never busy, never far from its place.
				x += 0.006 * Math.sin(t * drift[i * 2 + 1] + drift[i * 2]);
				y += 0.006 * Math.cos(t * drift[i * 2 + 1] * 0.8 + drift[i * 2]);
				const px = cx + x * s * grow;
				const py = cy + y * s * grow;
				ctx.moveTo(px + r, py);
				ctx.arc(px, py, r, 0, Math.PI * 2);
			}
			ctx.fill();
		}
		ctx.globalAlpha = 1;
	};

	const step = (dt: number) => {
		if (drawn !== want) {
			// Fade the old shape out; once unseen, swap in the new one.
			alpha = Math.max(0, alpha - dt / OUT);
			if (alpha === 0) drawn = want;
		} else if (drawn !== "none") alpha = Math.min(1, alpha + dt / IN);
	};

	const running = () => visible && !document.hidden;
	const frame = (time: number) => {
		raf = 0;
		const dt = prev ? Math.min(0.05, (time - prev) / 1000) : 1 / 60;
		prev = time;
		step(dt);
		draw(time);
		mark();
		if (running() && (drawn !== "none" || want !== "none")) raf = requestAnimationFrame(frame);
		else prev = 0;
	};
	const kick = () => {
		if (still) return;
		if (!raf && running()) raf = requestAnimationFrame(frame);
	};

	const resize = () => {
		const rect = box.getBoundingClientRect();
		dpr = Math.min(window.devicePixelRatio || 1, 2);
		w = rect.width;
		h = rect.height;
		canvas.width = Math.max(1, Math.round(w * dpr));
		canvas.height = Math.max(1, Math.round(h * dpr));
		draw(performance.now());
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
			// Off screen: finish any swap at once, so it never resumes half-faded.
			drawn = want;
			alpha = want === "none" ? 0 : 1;
			draw(performance.now());
			mark();
		}
	});
	io.observe(box);
	const onVisibility = () => {
		if (!document.hidden) kick();
	};
	document.addEventListener("visibilitychange", onVisibility);
	mark();

	return {
		show(name) {
			want = name;
			if (still) {
				drawn = name;
				alpha = name === "none" ? 0 : 1;
				draw(0);
				mark();
			} else {
				mark();
				kick();
			}
		},
		destroy() {
			cancelAnimationFrame(raf);
			ro.disconnect();
			io.disconnect();
			document.removeEventListener("visibilitychange", onVisibility);
		},
	};
}

/**
 * The follower: a sticky box in the side column of `.focus`. Each section carries a
 * `[data-accent-at="<shape>"]` marker at its top; the last one above the middle of the screen
 * names the shape. Before the first, and once `[data-accent-end]` is well up the screen, nothing.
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
		const glyph = glyphParam();
		box.dataset.glyph = String(glyph);
		const markers = Array.from(wrap.querySelectorAll<HTMLElement>("[data-accent-at]"));
		const names = markers.map((m) => m.dataset.accentAt as AccentShape);
		const shapes = new Map(names.map((name, i) => [name, shapeOf(name, DOTS, 7 + i, glyph)] as const));
		const end = wrap.querySelector<HTMLElement>("[data-accent-end]");
		const above = (el: Element, at: number) => el.getBoundingClientRect().top < window.innerHeight * at;

		const dots = runDots(box, canvas, shapes, false);
		const apply = () => {
			const passed = markers.filter((m) => above(m, LINE)).length;
			const done = end !== null && above(end, 0.4);
			const name: AccentShape | "none" = done || passed === 0 ? "none" : names[passed - 1];
			box.dataset.shape = name;
			dots.show(name);
		};
		apply();
		// Scroll is the one signal that never misses a crossing, even on a jump or a fast fling.
		let queued = 0;
		const onScroll = () => {
			if (queued) return;
			queued = requestAnimationFrame(() => {
				queued = 0;
				apply();
			});
		};
		window.addEventListener("scroll", onScroll, { passive: true });
		window.addEventListener("resize", onScroll);

		return () => {
			cancelAnimationFrame(queued);
			window.removeEventListener("scroll", onScroll);
			window.removeEventListener("resize", onScroll);
			dots.destroy();
		};
	}, [active]);

	return (
		<div className="focus__rail" aria-hidden="true">
			<div className="container focus__railgrid">
				<div className="focus__stick" ref={boxRef} data-shape="none" data-drawn="none">
					<canvas className="focus__canvas" ref={canvasRef} />
				</div>
			</div>
		</div>
	);
}

/** One section's own small, still shape: narrow screens and reduced motion. Always the finished shape. */
export function FocusMark({ shape }: { shape: AccentShape }) {
	const boxRef = useRef<HTMLDivElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const follow = useMedia(FOLLOW);

	useEffect(() => {
		const box = boxRef.current;
		const canvas = canvasRef.current;
		if (follow || !box || !canvas) return;
		const glyph = glyphParam();
		if (shape === "graph") box.dataset.glyph = String(glyph);
		const dots = runDots(box, canvas, new Map([[shape, shapeOf(shape, DOTS, 3, glyph)]]), true);
		dots.show(shape);
		return () => dots.destroy();
	}, [follow, shape]);

	return (
		<div className="focus__mark" ref={boxRef} data-shape={shape} data-drawn="none" aria-hidden="true">
			<canvas className="focus__canvas" ref={canvasRef} />
		</div>
	);
}
