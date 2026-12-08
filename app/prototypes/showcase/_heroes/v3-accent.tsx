"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

import { bagShape, clamp01, ease, gaugeShape, graphShape, mulberry32, resolveGlyph, searchShape, type Shape, tokenRgb } from "./v3-shapes";

/*
 * The small dot shapes beside the home sections after the hero.
 * Wide screens with motion: one cloud in a sticky side column follows the reader down the
 * sections. When the next section's top comes up past three quarters of the screen, the dots flow
 * from this section's finished shape into the next one's: a timed, eased morph of about a second
 * and a half, not tied to the scroll position, so it has landed before the heading is read.
 * A new section mid-flow re-aims every dot from where it is. Only section shapes, never the face.
 * Before the first section, nothing; after the last, it fades and stays behind.
 * Narrow screens, or reduced motion: no following; each section shows its own small, still shape.
 */

export type AccentShape = "graph" | "bag" | "search" | "gauge";

const DOTS = 420;
const FOLLOW = "(min-width: 40.01rem) and (prefers-reduced-motion: no-preference)";
/** A section takes over once its top passes this far down the screen, early enough for the morph to land before its heading is read. */
const LINE = 0.75;
/** The morph between two shapes, seconds; the share of it spent staggering the dots' starts; fades from and to nothing, seconds. */
const MORPH = 1.45;
const STAGGER = 0.32;
const OUT = 0.3;
const IN = 0.4;
/** How far a dot bows off the straight line mid-flight, as a share of its trip. */
const BEND = 0.22;

const glyphParam = () => resolveGlyph(new URLSearchParams(window.location.search).get("glyph"));
const easeOut = (t: number) => 1 - (1 - t) ** 3;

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
		case "gauge":
			return gaugeShape(n, rand);
		default:
			return graphShape(n, rand, glyph);
	}
}

/** A shape's dots reordered by angle around its centre, so dot i sits at much the same bearing in every shape and the flow sweeps instead of scattering. */
function byAngle(shape: Shape, n: number): Float32Array {
	let mx = 0;
	let my = 0;
	for (let i = 0; i < n; i++) {
		mx += shape.xy[i * 2];
		my += shape.xy[i * 2 + 1];
	}
	mx /= n;
	my /= n;
	const order = Array.from({ length: n }, (_, i) => i);
	const angle = order.map((i) => Math.atan2(shape.xy[i * 2 + 1] - my, shape.xy[i * 2] - mx));
	order.sort((a, b) => angle[a] - angle[b]);
	const out = new Float32Array(n * 2);
	order.forEach((from, to) => {
		out[to * 2] = shape.xy[from * 2];
		out[to * 2 + 1] = shape.xy[from * 2 + 1];
	});
	return out;
}

type Dots = { show: (name: AccentShape | "none") => void; destroy: () => void };

/**
 * Draws n dots that are always one finished shape or flowing between two. show() fades in from
 * nothing, morphs from shape to shape, or fades out to nothing. On the box: data-drawn is the shape
 * shown or being flowed into, data-from the one being left, data-progress the morph's 0..1,
 * data-alpha how strongly it is drawn, data-step the furthest any dot moved last frame, and
 * data-settled "true" once the wanted shape is complete and still.
 * Pauses off screen; with `still`, draws once and never animates.
 */
function runDots(box: HTMLElement, canvas: HTMLCanvasElement, shapes: Map<AccentShape, Shape>, still: boolean): Dots {
	const ctx = canvas.getContext("2d");
	if (!ctx) return { show: () => {}, destroy: () => {} };
	const n = DOTS;
	const rand = mulberry32(19);
	const targets = new Map(Array.from(shapes, ([name, shape]) => [name, byAngle(shape, n)] as const));
	// Lower contrast than the hero: body ink at half strength, a few accent dots.
	const ink = tokenRgb(box, "--color-ink");
	const accent = tokenRgb(box, "--color-accent");
	const colours = [`rgb(${ink.join(" ")})`, `rgb(${accent.join(" ")})`];
	const alphas = [0.5, 0.75];
	const group = new Uint8Array(n);
	const drift = new Float32Array(n * 2);
	// Each dot's start within the stagger: a sweep round the shape, loosened a little, and which way it bows.
	const delay = new Float32Array(n);
	const bow = new Float32Array(n);
	for (let i = 0; i < n; i++) {
		group[i] = rand() < 0.08 ? 1 : 0;
		drift[i * 2] = rand() * Math.PI * 2;
		drift[i * 2 + 1] = 0.5 + rand() * 0.6;
		delay[i] = clamp01((i / n) * 0.7 + rand() * 0.3);
		bow[i] = (rand() < 0.5 ? -1 : 1) * (0.5 + rand() * 0.5);
	}

	const pos = new Float32Array(n * 2);
	const from = new Float32Array(n * 2);
	let to: Float32Array | null = null;
	let drawn: AccentShape | "none" = "none";
	let left: AccentShape | "none" = "none";
	let want: AccentShape | "none" = "none";
	let morphing = false;
	let start = 0;
	let curve = ease;
	let stagger = STAGGER;
	let progress = 1;
	let alpha = 0;
	let moved = 0;
	let w = 0;
	let h = 0;
	let dpr = 1;
	let raf = 0;
	let prev = 0;
	let visible = false;

	const mark = () => {
		box.dataset.drawn = drawn;
		box.dataset.from = morphing ? left : "";
		box.dataset.progress = progress.toFixed(3);
		box.dataset.alpha = alpha.toFixed(2);
		box.dataset.step = moved.toFixed(3);
		box.dataset.settled = !morphing && drawn === want && (drawn === "none" ? alpha === 0 : alpha === 1) ? "true" : "false";
	};

	const snap = (name: AccentShape) => {
		const target = targets.get(name);
		if (!target) return;
		pos.set(target);
		to = target;
		drawn = name;
		morphing = false;
		progress = 1;
	};

	const draw = (time: number) => {
		ctx.setTransform(1, 0, 0, 1, 0, 0);
		ctx.clearRect(0, 0, canvas.width, canvas.height);
		if (drawn === "none" || alpha <= 0) return;
		const scale = (Math.min(w, h) / 2) * 0.9;
		const s = scale * dpr;
		const cx = (w / 2) * dpr;
		const cy = (h / 2) * dpr;
		const r = Math.min(1.4, Math.max(0.85, scale / 95)) * dpr;
		const t = still ? 0 : time / 1000;
		// A slight settle as it first arrives from nothing: 96% that grows to full size.
		const grow = 0.96 + 0.04 * alpha;
		for (let g = 0; g < 2; g++) {
			ctx.fillStyle = colours[g];
			ctx.globalAlpha = alphas[g] * alpha;
			ctx.beginPath();
			for (let i = 0; i < n; i++) {
				if (group[i] !== g) continue;
				// A slow, tiny wander per dot: alive, never busy, never far from its place.
				const x = pos[i * 2] + 0.006 * Math.sin(t * drift[i * 2 + 1] + drift[i * 2]);
				const y = pos[i * 2 + 1] + 0.006 * Math.cos(t * drift[i * 2 + 1] * 0.8 + drift[i * 2]);
				const px = cx + x * s * grow;
				const py = cy + y * s * grow;
				ctx.moveTo(px + r, py);
				ctx.arc(px, py, r, 0, Math.PI * 2);
			}
			ctx.fill();
		}
		ctx.globalAlpha = 1;
	};

	const step = (time: number, dt: number) => {
		moved = 0;
		if (want === "none") {
			alpha = Math.max(0, alpha - dt / OUT);
			if (alpha === 0) {
				drawn = "none";
				morphing = false;
				progress = 1;
			}
		} else alpha = Math.min(1, alpha + dt / IN);
		if (!morphing || !to) return;
		const k = (time - start) / 1000 / MORPH;
		progress = clamp01(k);
		const span = 1 - stagger;
		for (let i = 0; i < n; i++) {
			const e = k >= 1 ? 1 : curve(clamp01((k - delay[i] * stagger) / span));
			const fx = from[i * 2];
			const fy = from[i * 2 + 1];
			const dx = to[i * 2] - fx;
			const dy = to[i * 2 + 1] - fy;
			// Along the straight line, bowed sideways at mid-flight so the dots read as a flow.
			const b = BEND * bow[i] * Math.sin(Math.PI * e);
			const x = fx + dx * e - dy * b;
			const y = fy + dy * e + dx * b;
			moved = Math.max(moved, Math.hypot(x - pos[i * 2], y - pos[i * 2 + 1]));
			pos[i * 2] = x;
			pos[i * 2 + 1] = y;
		}
		if (k >= 1) morphing = false;
	};

	// Measured, not only taken from the observer: its first report can come a few frames late, and a
	// section change in that gap must still flow rather than land unseen.
	const onScreen = () => {
		const r = box.getBoundingClientRect();
		return r.bottom > 0 && r.top < window.innerHeight && r.width > 0;
	};
	const running = () => !document.hidden && (visible || onScreen());
	const frame = (time: number) => {
		raf = 0;
		const dt = prev ? Math.min(0.05, (time - prev) / 1000) : 1 / 60;
		prev = time;
		step(time, dt);
		draw(time);
		mark();
		if (running() && (drawn !== "none" || want !== "none")) raf = requestAnimationFrame(frame);
		else prev = 0;
	};
	const kick = () => {
		if (still) return;
		if (!raf && running()) raf = requestAnimationFrame(frame);
	};
	/** Lands where it is heading at once: nobody is watching. */
	const finish = () => {
		if (want === "none") {
			drawn = "none";
			alpha = 0;
			morphing = false;
			progress = 1;
		} else {
			snap(want);
			alpha = 1;
		}
		moved = 0;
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
			// Off screen: land at once, so it never resumes half-way.
			finish();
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
			if (name === want && !still) return;
			want = name;
			if (still) {
				finish();
				draw(0);
				mark();
				return;
			}
			if (name !== "none") {
				if (drawn === "none" || alpha === 0) {
					// Nothing on screen: start from the finished shape and fade it in.
					snap(name);
				} else if (name !== drawn) {
					// Flow from wherever every dot is now. From rest: ease in and out, starts staggered round
					// the shape. Mid-flow: every dot turns at once and keeps its speed (ease out), so none stalls.
					from.set(pos);
					to = targets.get(name) ?? null;
					left = drawn;
					curve = morphing ? easeOut : ease;
					stagger = morphing ? 0 : STAGGER;
					drawn = name;
					morphing = to !== null;
					start = performance.now();
					progress = 0;
				}
			}
			if (!running()) finish();
			mark();
			kick();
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
 * `[data-accent-at="<shape>"]` marker at its top; the last one above three quarters down the screen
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
