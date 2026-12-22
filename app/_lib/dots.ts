/*
 * Shared dot utilities for every canvas on the site: a seeded random, token colours read from CSS,
 * easing, and the geometry that spreads n dots along paths and over areas. A shape is always exactly
 * n dots ordered by angle, so dot i has a place in every shape and a morph is a per-dot interpolation.
 */

/** x0, y0, x1, y1 … in unit space (about -1..1), plus an optional 0..1 tone per dot. */
export type Shape = { xy: Float32Array; tone?: Float32Array };

export function mulberry32(seed: number) {
	let a = seed;
	return () => {
		a |= 0;
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/** A point in unit space. */
export type V = [number, number];

/** Points spread evenly along a polyline (by length), with a little jitter. */
export function alongPath(path: V[], k: number, rand: () => number, jitter: number, out: V[]) {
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

/** Points on a jittered grid inside a polygon, so a filled area reads as an even tint. */
export function fill(poly: V[], k: number, rand: () => number, out: V[]) {
	const xs = poly.map((p) => p[0]);
	const ys = poly.map((p) => p[1]);
	const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
	const inside = (x: number, y: number) => {
		let hit = false;
		for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
			const [xi, yi] = poly[i];
			const [xj, yj] = poly[j];
			if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
		}
		return hit;
	};
	const area = (x1 - x0) * (y1 - y0);
	const step = Math.sqrt(area / (k * 1.15));
	const pts: V[] = [];
	for (let y = y0 + step / 2; y < y1; y += step)
		for (let x = x0 + step / 2; x < x1; x += step) {
			const px = x + (rand() - 0.5) * step * 0.7;
			const py = y + (rand() - 0.5) * step * 0.7;
			if (inside(px, py)) pts.push([px, py]);
		}
	for (let n = 0; n < k && pts.length; n++) out.push(pts.splice(Math.floor(rand() * pts.length), 1)[0]);
}

export function arc(cx: number, cy: number, r: number, from: number, to: number, steps = 24): V[] {
	const p: V[] = [];
	for (let i = 0; i <= steps; i++) {
		const a = from + ((to - from) * i) / steps;
		p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
	}
	return p;
}

/** Fit to exactly n points, then order by angle so neighbours stay neighbours across shapes. */
export function finish(pts: V[], n: number, rand: () => number, tones?: number[]): Shape {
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

/** A rounded rectangle as a closed path. */
export function roundRect(x0: number, y0: number, x1: number, y1: number, r: number): V[] {
	return [
		...arc(x1 - r, y0 + r, r, -Math.PI / 2, 0, 6),
		...arc(x1 - r, y1 - r, r, 0, Math.PI / 2, 6),
		...arc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI, 6),
		...arc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5, 6),
		[x1 - r, y0],
	];
}

/** Resolve a palette token to [r, g, b] by painting it, so oklch() tokens work in every canvas. */
export function tokenRgb(host: Element, name: string): [number, number, number] {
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

export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
export const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);

export function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
	ctx.moveTo(x + r, y);
	ctx.arc(x, y, r, 0, Math.PI * 2);
}
