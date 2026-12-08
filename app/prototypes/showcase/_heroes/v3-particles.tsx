"use client";

import { useEffect, useRef } from "react";

/*
 * Dots that settle into the Vercel triangle, then morph with scroll through a
 * shopping bag (commerce) into an agent graph (agents). Every shape is sampled
 * from plain geometry into the same number of points, so dot i always has a
 * place in each shape and the morph is a per-dot interpolation.
 */

const LABELS = ["Vercel", "Commerce", "Agents"] as const;

type Shape = Float32Array; // x0, y0, x1, y1 … in unit space (about -1..1)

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
function finish(pts: V[], n: number, rand: () => number): Shape {
	while (pts.length < n) pts.push(pts[Math.floor(rand() * pts.length)]);
	pts.length = n;
	pts.sort((p, q) => Math.atan2(p[1] - 0.05, p[0]) - Math.atan2(q[1] - 0.05, q[0]));
	const s = new Float32Array(n * 2);
	pts.forEach(([x, y], i) => {
		s[i * 2] = x;
		s[i * 2 + 1] = y;
	});
	return s;
}

function triangleShape(n: number, rand: () => number): Shape {
	const a: V = [0, -0.86];
	const b: V = [0.98, 0.82];
	const c: V = [-0.98, 0.82];
	const pts: V[] = [];
	alongPath([a, b, c, a], Math.round(n * 0.5), rand, 0.025, pts);
	inTriangle(a, b, c, n - pts.length, rand, pts);
	return finish(pts, n, rand);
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

/** Resolve a palette token to rgb() by painting it, so oklch() tokens work in every canvas. */
function tokenRgb(host: Element, name: string): string {
	const probe = document.createElement("span");
	probe.style.color = `var(${name})`;
	probe.style.display = "none";
	host.appendChild(probe);
	const value = getComputedStyle(probe).color;
	probe.remove();
	const c = document.createElement("canvas");
	c.width = c.height = 1;
	const ctx = c.getContext("2d", { willReadFrequently: true });
	if (!ctx) return value;
	ctx.fillStyle = value;
	ctx.fillRect(0, 0, 1, 1);
	const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
	return `rgb(${r} ${g} ${b})`;
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);

/** Scroll progress through the hero (0..1) to a shape position (0 triangle, 1 bag, 2 graph). */
function morphFor(p: number) {
	if (p < 0.1) return 0;
	if (p < 0.4) return (p - 0.1) / 0.3;
	if (p < 0.55) return 1;
	if (p < 0.85) return 1 + (p - 0.55) / 0.3;
	return 2;
}

export function ParticleMorph() {
	const boxRef = useRef<HTMLDivElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const labelsRef = useRef<HTMLOListElement>(null);

	useEffect(() => {
		const box = boxRef.current;
		const canvas = canvasRef.current;
		const labels = labelsRef.current;
		const hero = box?.closest(".hero");
		const ctx = canvas?.getContext("2d");
		if (!box || !canvas || !labels || !hero || !ctx) return;

		const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		const narrow = window.matchMedia("(max-width: 40rem)").matches;
		const n = narrow ? 460 : 920;
		const rand = mulberry32(7);
		const shapes = [triangleShape(n, rand), bagShape(n, rand), graphShape(n, rand)];

		const colours = [tokenRgb(hero, "--color-name"), tokenRgb(hero, "--color-field-ink"), tokenRgb(hero, "--color-signal")];
		// Per dot: colour group, radius, stagger, swirl direction, follow speed.
		const group = new Uint8Array(n);
		const radius = new Float32Array(n);
		const stagger = new Float32Array(n);
		const swirl = new Float32Array(n * 2);
		const speed = new Float32Array(n);
		for (let i = 0; i < n; i++) {
			const r = rand();
			group[i] = r < 0.05 ? 2 : r < 0.32 ? 1 : 0;
			radius[i] = 0.7 + rand() ** 2 * 1.3;
			stagger[i] = rand();
			const a = rand() * Math.PI * 2;
			const m = 0.08 + rand() * 0.22;
			swirl[i * 2] = Math.cos(a) * m;
			swirl[i * 2 + 1] = Math.sin(a) * m;
			speed[i] = 3.2 + rand() * 3.4;
		}

		// Positions in unit space; start scattered unless motion is reduced.
		const pos = new Float32Array(n * 2);
		for (let i = 0; i < n; i++) {
			if (reduce) {
				pos[i * 2] = shapes[0][i * 2];
				pos[i * 2 + 1] = shapes[0][i * 2 + 1];
			} else {
				pos[i * 2] = (rand() - 0.5) * 3.2;
				pos[i * 2 + 1] = (rand() - 0.5) * 2.6;
			}
		}

		let w = 0;
		let h = 0;
		let dpr = 1;
		let morph = 0;
		let active = -1;
		let raf = 0;
		let last = 0;
		let visible = true;

		const setActive = (i: number) => {
			if (i === active) return;
			active = i;
			labels.querySelectorAll("li").forEach((li, j) => li.toggleAttribute("data-active", j === i));
		};

		const draw = () => {
			ctx.setTransform(1, 0, 0, 1, 0, 0);
			ctx.clearRect(0, 0, canvas.width, canvas.height);
			const scale = (Math.min(w, h * 1.05) / 2) * 0.82 * dpr;
			const cx = (w / 2) * dpr;
			const cy = h * 0.47 * dpr;
			for (let g = 0; g < 3; g++) {
				ctx.fillStyle = colours[g];
				ctx.globalAlpha = g === 1 ? 0.7 : 1;
				ctx.beginPath();
				for (let i = 0; i < n; i++) {
					if (group[i] !== g) continue;
					const x = cx + pos[i * 2] * scale;
					const y = cy + pos[i * 2 + 1] * scale;
					const r = radius[i] * dpr;
					ctx.moveTo(x + r, y);
					ctx.arc(x, y, r, 0, Math.PI * 2);
				}
				ctx.fill();
			}
			ctx.globalAlpha = 1;
		};

		/** One step toward the current targets; returns how far the dots still have to go. */
		const step = (dt: number) => {
			const seg = morph >= 2 ? 1 : Math.floor(morph);
			const f = morph - seg;
			const from = shapes[seg];
			const to = shapes[seg + 1];
			let left = 0;
			for (let i = 0; i < n; i++) {
				const fi = ease(clamp01((f - stagger[i] * 0.3) / 0.7));
				const bend = Math.sin(fi * Math.PI);
				const tx = from[i * 2] + (to[i * 2] - from[i * 2]) * fi + swirl[i * 2] * bend;
				const ty = from[i * 2 + 1] + (to[i * 2 + 1] - from[i * 2 + 1]) * fi + swirl[i * 2 + 1] * bend;
				const k = 1 - Math.exp(-dt * speed[i]);
				const dx = tx - pos[i * 2];
				const dy = ty - pos[i * 2 + 1];
				pos[i * 2] += dx * k;
				pos[i * 2 + 1] += dy * k;
				left += Math.abs(dx) + Math.abs(dy);
			}
			return left / n;
		};

		const frame = (t: number) => {
			raf = 0;
			const dt = last ? Math.min(0.05, (t - last) / 1000) : 1 / 60;
			last = t;
			const left = step(dt);
			draw();
			// Stop once settled; scroll or visibility starts it again.
			if (left > 0.0004 && visible && !document.hidden) raf = requestAnimationFrame(frame);
			else last = 0;
		};

		const kick = () => {
			if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
		};

		const readScroll = () => {
			const rect = hero.getBoundingClientRect();
			const travel = Math.max(rect.height * 0.5, rect.height - box.offsetHeight - 80);
			morph = morphFor(clamp01(-rect.top / travel));
			setActive(morph < 0.5 ? 0 : morph < 1.5 ? 1 : 2);
		};

		const resize = () => {
			const rect = box.getBoundingClientRect();
			dpr = Math.min(window.devicePixelRatio || 1, 2);
			w = rect.width;
			h = rect.height;
			canvas.width = Math.round(w * dpr);
			canvas.height = Math.round(h * dpr);
			draw();
		};

		const ro = new ResizeObserver(resize);
		ro.observe(box);
		resize();
		setActive(0);

		if (reduce) {
			draw();
			return () => ro.disconnect();
		}

		let ticking = false;
		const onScroll = () => {
			if (ticking) return;
			ticking = true;
			requestAnimationFrame(() => {
				ticking = false;
				readScroll();
				kick();
			});
		};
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
		document.addEventListener("visibilitychange", onVisibility);
		readScroll();
		kick();

		return () => {
			cancelAnimationFrame(raf);
			ro.disconnect();
			io.disconnect();
			window.removeEventListener("scroll", onScroll);
			document.removeEventListener("visibilitychange", onVisibility);
		};
	}, []);

	return (
		<>
			<div className="hero3__art" ref={boxRef} aria-hidden="true">
				<canvas className="hero3__canvas" ref={canvasRef} />
			</div>
			<ol className="hero3__labels" ref={labelsRef} aria-hidden="true">
				{LABELS.map((label, i) => (
					<li key={label} data-active={i === 0 ? "" : undefined}>
						{label}
					</li>
				))}
			</ol>
		</>
	);
}
