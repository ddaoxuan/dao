"use client";

import { useEffect, useRef } from "react";

/*
 * Dots that settle into a stippled portrait, then morph with scroll into a
 * shopping bag (commerce) and an agent graph (agents). The portrait is sampled
 * once at authoring time (v3-face-sample.mjs → v3-face.json); the other shapes
 * come from plain geometry with the same number of points, so dot i always has
 * a place in each shape and the morph is a per-dot interpolation.
 */

const STAGES = [
	{ label: "you", caption: "Working with customer teams at Vercel, from London." },
	{ label: "commerce", caption: "Next.js e-commerce, and a contributor to enterprise-commerce." },
	{ label: "agents", caption: "AI agents and software factories, built with customers." },
] as const;

type FaceSet = { desktop: number[]; mobile: number[] };
type FaceData = { light: FaceSet; dark: FaceSet };

/** x0, y0, x1, y1 … in unit space (about -1..1), plus an optional 0..1 tone per dot. */
type Shape = { xy: Float32Array; tone?: Float32Array };

function mulberry32(seed: number) {
	let a = seed;
	return () => {
		a |= 0;
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

type V = [number, number];

/** Points spread evenly along a polyline (by length), with a little jitter. */
function alongPath(path: V[], k: number, rand: () => number, jitter: number, out: V[]) {
	const lens: number[] = [];
	let total = 0;
	for (let i = 0; i < path.length - 1; i++) {
		const l = Math.hypot(path[i + 1][0] - path[i][0], path[i + 1][1] - path[i][1]);
		lens.push(l);
		total += l;
	}
	for (let n = 0; n < k; n++) {
		let d = ((n + rand() * 0.6) / k) * total;
		let s = 0;
		while (s < lens.length - 1 && d > lens[s]) d -= lens[s++];
		const t = Math.min(1, d / lens[s]);
		const [ax, ay] = path[s];
		const [bx, by] = path[s + 1];
		out.push([ax + (bx - ax) * t + (rand() - 0.5) * jitter, ay + (by - ay) * t + (rand() - 0.5) * jitter]);
	}
}

function inTriangle(a: V, b: V, c: V, k: number, rand: () => number, out: V[]) {
	for (let n = 0; n < k; n++) {
		let u = rand();
		let v = rand();
		if (u + v > 1) {
			u = 1 - u;
			v = 1 - v;
		}
		out.push([a[0] + (b[0] - a[0]) * u + (c[0] - a[0]) * v, a[1] + (b[1] - a[1]) * u + (c[1] - a[1]) * v]);
	}
}

function inDisc(cx: number, cy: number, r: number, k: number, rand: () => number, out: V[]) {
	for (let n = 0; n < k; n++) {
		const a = rand() * Math.PI * 2;
		const d = Math.sqrt(rand()) * r;
		out.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]);
	}
}

function arc(cx: number, cy: number, r: number, from: number, to: number, steps = 24): V[] {
	const p: V[] = [];
	for (let i = 0; i <= steps; i++) {
		const a = from + ((to - from) * i) / steps;
		p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
	}
	return p;
}

/** Fit to exactly n points, then order by angle so neighbours stay neighbours across shapes. */
function finish(pts: V[], n: number, rand: () => number, tones?: number[]): Shape {
	const idx: number[] = pts.map((_, i) => i);
	while (idx.length < n) idx.push(Math.floor(rand() * pts.length));
	idx.length = n;
	const angle = (i: number) => Math.atan2(pts[i][1] - 0.05, pts[i][0]);
	idx.sort((p, q) => angle(p) - angle(q));
	const xy = new Float32Array(n * 2);
	const tone = tones ? new Float32Array(n) : undefined;
	idx.forEach((j, i) => {
		xy[i * 2] = pts[j][0];
		xy[i * 2 + 1] = pts[j][1];
		if (tone && tones) tone[i] = tones[j];
	});
	return { xy, tone };
}

/** The sampled portrait: flat [x, y, t, …] in thousandths, nudged so the head sits centred. */
function faceShape(flat: number[], rand: () => number): Shape {
	const pts: V[] = [];
	const tones: number[] = [];
	for (let i = 0; i < flat.length; i += 3) {
		pts.push([flat[i] / 1000 + 0.12, flat[i + 1] / 1000]);
		tones.push(flat[i + 2] / 9);
	}
	return finish(pts, pts.length, rand, tones);
}

function bagShape(n: number, rand: () => number): Shape {
	const tl: V = [-0.68, -0.28];
	const tr: V = [0.68, -0.28];
	const br: V = [0.78, 0.86];
	const bl: V = [-0.78, 0.86];
	const pts: V[] = [];
	alongPath([tl, tr, br, bl, tl], Math.round(n * 0.42), rand, 0.025, pts);
	// The handle: one strap in two strands, from the top hem up and over.
	alongPath(arc(0, -0.28, 0.36, Math.PI, Math.PI * 2), Math.round(n * 0.12), rand, 0.03, pts);
	alongPath(arc(0, -0.28, 0.44, Math.PI, Math.PI * 2), Math.round(n * 0.1), rand, 0.03, pts);
	// A hem line under the opening.
	alongPath([[-0.69, -0.1], [0.69, -0.1]], Math.round(n * 0.08), rand, 0.02, pts);
	inTriangle(tl, tr, br, Math.round((n - pts.length) / 2), rand, pts);
	inTriangle(tl, br, bl, n - pts.length, rand, pts);
	return finish(pts, n, rand);
}

function graphShape(n: number, rand: () => number): Shape {
	const nodes: [number, number, number][] = [
		[0, 0.02, 0.17],
		[-0.74, -0.62, 0.1],
		[0.62, -0.74, 0.1],
		[-0.95, 0.3, 0.08],
		[0.92, 0.18, 0.11],
		[-0.42, 0.84, 0.09],
		[0.48, 0.82, 0.08],
	];
	const edges: [number, number][] = [
		[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [1, 3], [2, 4], [4, 6], [5, 6],
	];
	const pts: V[] = [];
	const edgeShare = Math.round(n * 0.5);
	const lengths = edges.map(([i, j]) => Math.hypot(nodes[j][0] - nodes[i][0], nodes[j][1] - nodes[i][1]));
	const total = lengths.reduce((s, l) => s + l, 0);
	edges.forEach(([i, j], e) => {
		const [ax, ay, ar] = nodes[i];
		const [bx, by, br] = nodes[j];
		const l = lengths[e];
		// Start and end at the node rims, not their centres.
		const a: V = [ax + ((bx - ax) / l) * (ar + 0.05), ay + ((by - ay) / l) * (ar + 0.05)];
		const b: V = [bx - ((bx - ax) / l) * (br + 0.05), by - ((by - ay) / l) * (br + 0.05)];
		alongPath([a, b], Math.round((edgeShare * l) / total), rand, 0.012, pts);
	});
	const area = nodes.reduce((s, [, , r]) => s + r * r, 0);
	const rest = n - pts.length;
	nodes.forEach(([x, y, r], i) => {
		const k = Math.round((rest * r * r) / area);
		const ring = Math.round(k * 0.55);
		alongPath(arc(x, y, r, 0, Math.PI * 2, 32), ring, rand, 0.015, pts);
		inDisc(x, y, i === 0 ? r * 0.55 : r * 0.45, k - ring, rand, pts);
	});
	return finish(pts, n, rand);
}

/** Resolve a palette token to [r, g, b] by painting it, so oklch() tokens work in every canvas. */
function tokenRgb(host: Element, name: string): [number, number, number] {
	const probe = document.createElement("span");
	probe.style.color = `var(${name})`;
	probe.style.display = "none";
	host.appendChild(probe);
	const value = getComputedStyle(probe).color;
	probe.remove();
	const c = document.createElement("canvas");
	c.width = c.height = 1;
	const ctx = c.getContext("2d", { willReadFrequently: true });
	if (!ctx) return [128, 128, 128];
	ctx.fillStyle = value;
	ctx.fillRect(0, 0, 1, 1);
	const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
	return [r, g, b];
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);

/**
 * Scroll progress through the track (0..1) to a shape position (0 face, 1 bag, 2 graph).
 * Each shape holds for a fifth of the track; the two morphs take a fifth each.
 */
function morphFor(p: number) {
	if (p < 0.2) return 0;
	if (p < 0.4) return (p - 0.2) / 0.2;
	if (p < 0.6) return 1;
	if (p < 0.8) return 1 + (p - 0.6) / 0.2;
	return 2;
}

export function ParticleMorph() {
	const boxRef = useRef<HTMLDivElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const railRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const box = boxRef.current;
		const canvas = canvasRef.current;
		const rail = railRef.current;
		const hero = box?.closest(".hero");
		const ctx = canvas?.getContext("2d");
		if (!box || !canvas || !rail || !hero || !ctx) return;
		const marker = rail.querySelector<HTMLElement>(".hero3__marker");
		const ticks = Array.from(rail.querySelectorAll<HTMLElement>(".hero3__ticks li"));
		const captions = Array.from(rail.querySelectorAll<HTMLElement>(".hero3__caption"));
		const hint = rail.querySelector<HTMLElement>(".hero3__hint");

		let cancelled = false;
		let teardown = () => {};

		import("./v3-face.json").then((mod) => {
			if (cancelled) return;
			const face = (mod.default ?? mod) as FaceData;
			teardown = start(face);
		});

		function start(face: FaceData) {
			if (!box || !canvas || !hero || !ctx) return () => {};
			const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
			const narrow = window.matchMedia("(max-width: 40rem)").matches;

			// Light field (sand): dark dots, so density follows the dark; otherwise the light.
			const [fr, fg, fb] = tokenRgb(hero, "--color-field");
			const lightField = (0.2126 * fr + 0.7152 * fg + 0.0722 * fb) / 255 > 0.5;
			const set = lightField ? face.dark : face.light;
			const rand = mulberry32(7);
			const portrait = faceShape(narrow ? set.mobile : set.desktop, rand);
			const n = portrait.xy.length / 2;
			const shapes = [portrait, bagShape(n, rand), graphShape(n, rand)];
			const faceTone = portrait.tone ?? new Float32Array(n);

			const colours = (["--color-name", "--color-field-ink", "--color-signal"] as const).map((name) => {
				const [r, g, b] = tokenRgb(hero, name);
				return `rgb(${r} ${g} ${b})`;
			});
			// Full opacity on small screens, where the canvas is the main picture.
			const inkAlpha = narrow ? 1 : 0.85;
			// Dot size follows the drawn size of the shape (set on resize), so the stipple keeps its weight.
			let size = 1;

			// Per dot: colour group, radii, stagger, swirl, follow speed, idle drift.
			const group = new Uint8Array(n);
			const baseR = new Float32Array(n);
			const faceR = new Float32Array(n);
			const stagger = new Float32Array(n);
			const swirl = new Float32Array(n * 2);
			const speed = new Float32Array(n);
			const drift = new Float32Array(n * 4);
			for (let i = 0; i < n; i++) {
				const r = rand();
				group[i] = r < 0.05 ? 2 : r < 0.3 ? 1 : 0;
				baseR[i] = 0.75 + rand() ** 2 * 1.1;
				faceR[i] = (lightField ? 0.75 : 0.65) + faceTone[i] * (lightField ? 0.9 : 0.8);
				stagger[i] = rand();
				const a = rand() * Math.PI * 2;
				const m = 0.08 + rand() * 0.22;
				swirl[i * 2] = Math.cos(a) * m;
				swirl[i * 2 + 1] = Math.sin(a) * m;
				speed[i] = 3.2 + rand() * 3.4;
				drift[i * 4] = 0.4 + rand() * 0.6;
				drift[i * 4 + 1] = 0.4 + rand() * 0.6;
				drift[i * 4 + 2] = rand() * Math.PI * 2;
				drift[i * 4 + 3] = rand() * Math.PI * 2;
			}

			// Positions in unit space; start scattered unless motion is reduced.
			const pos = new Float32Array(n * 2);
			for (let i = 0; i < n; i++) {
				if (reduce) {
					pos[i * 2] = portrait.xy[i * 2];
					pos[i * 2 + 1] = portrait.xy[i * 2 + 1];
				} else {
					pos[i * 2] = (rand() - 0.5) * 3.2;
					pos[i * 2 + 1] = (rand() - 0.5) * 2.6;
				}
			}

			let w = 0;
			let h = 0;
			let dpr = 1;
			let morph = 0;
			let progress = 0;
			let raf = 0;
			let last = 0;
			let visible = true;
			// Cursor, in unit space, and how much it currently pushes (eases in and out).
			let mx = 0;
			let my = 0;
			let hoverTarget = 0;
			let hover = 0;

			const unitScale = () => (Math.min(w, h) / 2) * 0.92;

			const draw = () => {
				ctx.setTransform(1, 0, 0, 1, 0, 0);
				ctx.clearRect(0, 0, canvas.width, canvas.height);
				const scale = unitScale() * dpr;
				const cx = (w / 2) * dpr;
				const cy = (h / 2) * dpr;
				const faceness = ease(clamp01(1 - morph));
				for (let g = 0; g < 3; g++) {
					ctx.fillStyle = colours[g];
					ctx.globalAlpha = g === 1 ? inkAlpha : 1;
					ctx.beginPath();
					for (let i = 0; i < n; i++) {
						if (group[i] !== g) continue;
						const x = cx + pos[i * 2] * scale;
						const y = cy + pos[i * 2 + 1] * scale;
						const r = (baseR[i] + (faceR[i] - baseR[i]) * faceness) * size * dpr;
						ctx.moveTo(x + r, y);
						ctx.arc(x, y, r, 0, Math.PI * 2);
					}
					ctx.fill();
				}
				ctx.globalAlpha = 1;
			};

			const step = (dt: number, time: number) => {
				const seg = morph >= 2 ? 1 : Math.floor(morph);
				const f = morph - seg;
				const from = shapes[seg].xy;
				const to = shapes[seg + 1].xy;
				hover += (hoverTarget - hover) * (1 - Math.exp(-dt * 4));
				const amp = 0.008;
				const jitter = 0.0012;
				const reach = 0.24;
				const push = 0.07 * hover;
				const t = time / 1000;
				for (let i = 0; i < n; i++) {
					const fi = ease(clamp01((f - stagger[i] * 0.3) / 0.7));
					const bend = Math.sin(fi * Math.PI);
					let tx = from[i * 2] + (to[i * 2] - from[i * 2]) * fi + swirl[i * 2] * bend;
					let ty = from[i * 2 + 1] + (to[i * 2 + 1] - from[i * 2 + 1]) * fi + swirl[i * 2 + 1] * bend;
					// Idle drift: a slow swell that neighbours share, so the stipple keeps its grain,
					// plus a much smaller wander of each dot of its own.
					tx += amp * Math.sin(t * 0.55 + ty * 3.1) + jitter * Math.sin(t * drift[i * 4] + drift[i * 4 + 2]);
					ty += amp * Math.cos(t * 0.45 + tx * 2.7) + jitter * Math.cos(t * drift[i * 4 + 1] + drift[i * 4 + 3]);
					if (push > 0.0005) {
						const dx = tx - mx;
						const dy = ty - my;
						const d2 = dx * dx + dy * dy;
						if (d2 < reach * reach) {
							const d = Math.sqrt(d2) + 1e-4;
							const k = (1 - d / reach) ** 2 * push;
							tx += (dx / d) * k;
							ty += (dy / d) * k;
						}
					}
					const k = 1 - Math.exp(-dt * speed[i]);
					pos[i * 2] += (tx - pos[i * 2]) * k;
					pos[i * 2 + 1] += (ty - pos[i * 2 + 1]) * k;
				}
			};

			// The stage indicator, captions and scroll hint, written only when they change.
			let shownMarker = -1;
			let shownStage = -1;
			let shownHint = -1;
			const shownCaption = [-1, -1, -1];
			const paintUi = () => {
				const m = Math.round(morph * 1000) / 1000;
				if (marker && m !== shownMarker) {
					shownMarker = m;
					marker.style.transform = `translateX(${m * 100}%)`;
				}
				const stage = Math.round(morph);
				if (stage !== shownStage) {
					shownStage = stage;
					ticks.forEach((li, j) => li.toggleAttribute("data-active", j === stage));
				}
				captions.forEach((el, j) => {
					const o = Math.round(clamp01(1 - Math.abs(morph - j) * 2.5) * 100) / 100;
					if (o !== shownCaption[j]) {
						shownCaption[j] = o;
						el.style.opacity = String(o);
					}
				});
				const ho = Math.round(clamp01(1 - progress * 25) * 100) / 100;
				if (hint && ho !== shownHint) {
					shownHint = ho;
					hint.style.opacity = String(ho);
				}
			};

			const readScroll = () => {
				const rect = hero.getBoundingClientRect();
				const travel = rect.height - window.innerHeight;
				progress = travel > 1 ? clamp01(-rect.top / travel) : 0;
				morph = morphFor(progress);
			};

			const frame = (time: number) => {
				raf = 0;
				const dt = last ? Math.min(0.05, (time - last) / 1000) : 1 / 60;
				last = time;
				readScroll();
				step(dt, time);
				draw();
				paintUi();
				// Runs while on screen (the drift never fully settles); stops when hidden or scrolled away.
				if (visible && !document.hidden) raf = requestAnimationFrame(frame);
				else last = 0;
			};

			const kick = () => {
				if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
			};

			const resize = () => {
				const rect = box.getBoundingClientRect();
				dpr = Math.min(window.devicePixelRatio || 1, 2);
				w = rect.width;
				h = rect.height;
				canvas.width = Math.round(w * dpr);
				canvas.height = Math.round(h * dpr);
				size = Math.min(1.5, Math.max(1, unitScale() / 210));
				draw();
			};

			const ro = new ResizeObserver(resize);
			ro.observe(box);
			resize();

			if (reduce) {
				draw();
				return () => ro.disconnect();
			}

			// Soft repel for a mouse only: touch scrolls the page and should not shove the dots.
			const onPointer = (e: PointerEvent) => {
				if (e.pointerType !== "mouse") return;
				const rect = box.getBoundingClientRect();
				const s = unitScale();
				mx = (e.clientX - rect.left - w / 2) / s;
				my = (e.clientY - rect.top - h / 2) / s;
				const pad = 48;
				hoverTarget =
					e.clientX > rect.left - pad && e.clientX < rect.right + pad && e.clientY > rect.top - pad && e.clientY < rect.bottom + pad
						? 1
						: 0;
			};
			const onLeave = () => {
				hoverTarget = 0;
			};
			const onScroll = () => kick();
			const io = new IntersectionObserver(([entry]) => {
				visible = entry.isIntersecting;
				if (visible) kick();
				else if (raf) {
					cancelAnimationFrame(raf);
					raf = 0;
					last = 0;
				}
			});
			io.observe(box);
			const onVisibility = () => {
				if (!document.hidden) kick();
			};
			window.addEventListener("scroll", onScroll, { passive: true });
			window.addEventListener("pointermove", onPointer, { passive: true });
			document.documentElement.addEventListener("pointerleave", onLeave);
			document.addEventListener("visibilitychange", onVisibility);
			kick();

			return () => {
				cancelAnimationFrame(raf);
				ro.disconnect();
				io.disconnect();
				window.removeEventListener("scroll", onScroll);
				window.removeEventListener("pointermove", onPointer);
				document.documentElement.removeEventListener("pointerleave", onLeave);
				document.removeEventListener("visibilitychange", onVisibility);
			};
		}

		return () => {
			cancelled = true;
			teardown();
		};
	}, []);

	return (
		<div className="hero3__visual" ref={railRef}>
			<div className="hero3__art" ref={boxRef} aria-hidden="true">
				<canvas className="hero3__canvas" ref={canvasRef} />
			</div>
			<div className="hero3__meta" aria-hidden="true">
				<div className="hero3__stages">
					<ol className="hero3__ticks">
						{STAGES.map((stage, i) => (
							<li key={stage.label} data-active={i === 0 ? "" : undefined}>
								{stage.label}
							</li>
						))}
					</ol>
					<span className="hero3__marker" />
				</div>
				<div className="hero3__captions">
					{STAGES.map((stage) => (
						<p key={stage.label} className="hero3__caption">
							{stage.caption}
						</p>
					))}
				</div>
				<p className="hero3__hint">Scroll</p>
			</div>
		</div>
	);
}
