/*
 * Dot shapes for the hero and the small accents that follow it down the page.
 * The portrait is sampled once at authoring time (face-sample.mjs → face.json);
 * the bag and the agent graph come from plain geometry with the same number of points,
 * so dot i always has a place in each shape and a morph is a per-dot interpolation.
 */

export type FaceSet = { desktop: number[]; mobile: number[] };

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

/** Points on a jittered grid inside a polygon, so a filled area reads as an even tint. */
function fill(poly: V[], k: number, rand: () => number, out: V[]) {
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

/**
 * The sampled portrait: flat [x, y, t, …] in thousandths, nudged so the head sits centred.
 * With n, a random subset of n dots (the stipple order is already random).
 */
export function faceShape(flat: number[], rand: () => number, n = flat.length / 3): Shape {
	const pts: V[] = [];
	const tones: number[] = [];
	for (let i = 0; i < flat.length; i += 3) {
		pts.push([flat[i] / 1000 + 0.12, flat[i + 1] / 1000]);
		tones.push(flat[i + 2] / 9);
	}
	return finish(pts, Math.min(n, pts.length), rand, tones);
}

/**
 * A shopping bag, drawn the way an icon would be: a body a little wider at the base, a strong
 * rim, a lightly tinted fill, and one rounded handle standing clear above the opening.
 */
export function bagShape(n: number, rand: () => number): Shape {
	const tl: V = [-0.62, -0.22];
	const tr: V = [0.62, -0.22];
	const br: V = [0.72, 0.9];
	const bl: V = [-0.72, 0.9];
	const pts: V[] = [];
	alongPath([tl, tr, br, bl, tl], Math.round(n * 0.4), rand, 0.02, pts);
	// The handle: a tall rounded loop, two strands thick so it holds at small sizes.
	const handle = (r: number): V[] => [[-0.3, -0.22], ...arc(0, -0.5, 0.3, Math.PI, Math.PI * 2, 20).map(([x, y]) => [x * (r / 0.3), y] as V), [0.3, -0.22]];
	alongPath(handle(0.3), Math.round(n * 0.14), rand, 0.02, pts);
	alongPath(handle(0.36), Math.round(n * 0.12), rand, 0.02, pts);
	// A fold line under the opening.
	alongPath([[-0.6, -0.04], [0.6, -0.04]], Math.round(n * 0.06), rand, 0.015, pts);
	fill([[-0.6, 0.03], [0.6, 0.03], [0.66, 0.84], [-0.66, 0.84]], n - pts.length, rand, pts);
	return finish(pts, n, rand);
}

/** A rounded rectangle as a closed path. */
function roundRect(x0: number, y0: number, x1: number, y1: number, r: number): V[] {
	return [
		...arc(x1 - r, y0 + r, r, -Math.PI / 2, 0, 6),
		...arc(x1 - r, y1 - r, r, 0, Math.PI / 2, 6),
		...arc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI, 6),
		...arc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5, 6),
		[x1 - r, y0],
	];
}

/** An open arrowhead (a chevron) at tip, pointing along (dx, dy). */
function head(tip: V, dx: number, dy: number, size: number, k: number, rand: () => number, out: V[]) {
	const l = Math.hypot(dx, dy);
	const [ux, uy] = [dx / l, dy / l];
	const back: V = [tip[0] - ux * size, tip[1] - uy * size];
	alongPath([[back[0] - uy * size * 0.75, back[1] + ux * size * 0.75], tip, [back[0] + uy * size * 0.75, back[1] - ux * size * 0.75]], k, rand, 0.03, out);
}

/** Glyph 1. The agent loop: think, act, observe, round again. Three nodes on a ring, an arrow on each leg. */
function loopGlyph(n: number, rand: () => number): V[] {
	const pts: V[] = [];
	const [cx, cy, r] = [0, 0.05, 0.66];
	const nodes = [-Math.PI / 2, Math.PI / 6, (Math.PI * 5) / 6];
	const gap = 0.42;
	nodes.forEach((a0, i) => {
		const a1 = nodes[(i + 1) % 3] + (i === 2 ? Math.PI * 2 : 0);
		alongPath(arc(cx, cy, r, a0 + gap, a1 - gap, 24), Math.round(n * 0.13), rand, 0.045, pts);
		const end = a1 - gap;
		head([cx + Math.cos(end) * r, cy + Math.sin(end) * r], -Math.sin(end), Math.cos(end), 0.16, Math.round(n * 0.05), rand, pts);
	});
	const each = Math.floor((n - pts.length) / 3);
	nodes.forEach((a, i) => {
		const k = i === 2 ? n - pts.length : each;
		const [x, y] = [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
		alongPath(arc(x, y, 0.2, 0, Math.PI * 2, 24), Math.round(k * 0.45), rand, 0.02, pts);
		fill(arc(x, y, 0.15, 0, Math.PI * 2, 20), k - Math.round(k * 0.45), rand, pts);
	});
	return pts;
}

/** Glyph 2. A terminal: a window, a prompt, a cursor, and two short lines of tool output. */
function terminalGlyph(n: number, rand: () => number): V[] {
	const pts: V[] = [];
	alongPath(roundRect(-0.88, -0.66, 0.88, 0.7, 0.14), Math.round(n * 0.4), rand, 0.035, pts);
	alongPath([[-0.86, -0.36], [0.86, -0.36]], Math.round(n * 0.1), rand, 0.02, pts);
	// The prompt, bold, and the block cursor after it.
	alongPath([[-0.62, -0.14], [-0.32, 0.06], [-0.62, 0.26]], Math.round(n * 0.14), rand, 0.06, pts);
	alongPath([[-0.62, 0.46], [-0.3, 0.46]], Math.round(n * 0.07), rand, 0.06, pts);
	alongPath([[-0.16, 0.46], [0.5, 0.46]], Math.round(n * 0.1), rand, 0.06, pts);
	fill([[0.1, -0.12], [0.3, -0.12], [0.3, 0.24], [0.1, 0.24]], n - pts.length, rand, pts);
	return pts;
}

/** Glyph 3. A spec becomes a pull request: a page of lines, an arrow, the pull request mark. */
function specGlyph(n: number, rand: () => number): V[] {
	const pts: V[] = [];
	// The page, with a folded corner and three lines of text.
	alongPath([[-0.92, -0.62], [-0.52, -0.62], [-0.36, -0.46], [-0.36, 0.66], [-0.92, 0.66], [-0.92, -0.62]], Math.round(n * 0.26), rand, 0.035, pts);
	for (const y of [-0.22, 0.04, 0.3]) alongPath([[-0.8, y], [y > 0.2 ? -0.62 : -0.48, y]], Math.round(n * 0.035), rand, 0.04, pts);
	// The arrow.
	alongPath([[-0.24, 0.02], [0.06, 0.02]], Math.round(n * 0.06), rand, 0.04, pts);
	head([0.08, 0.02], 1, 0, 0.14, Math.round(n * 0.04), rand, pts);
	// The pull request mark: a branch with two commits, and a line that comes back round to it.
	const nodeAt = (x: number, y: number, k: number) => {
		alongPath(arc(x, y, 0.13, 0, Math.PI * 2, 20), Math.round(k * 0.6), rand, 0.025, pts);
		inDisc(x, y, 0.07, k - Math.round(k * 0.6), rand, pts);
	};
	alongPath([[0.36, -0.38], [0.36, 0.4]], Math.round(n * 0.08), rand, 0.04, pts);
	alongPath([[0.8, 0.4], [0.8, -0.2], ...arc(0.62, -0.2, 0.18, 0, -Math.PI / 2, 8), [0.56, -0.38]], Math.round(n * 0.08), rand, 0.04, pts);
	head([0.54, -0.38], -1, 0, 0.12, Math.round(n * 0.035), rand, pts);
	const each = Math.floor((n - pts.length) / 3);
	nodeAt(0.36, -0.52, each);
	nodeAt(0.36, 0.54, each);
	nodeAt(0.8, 0.54, n - pts.length);
	return pts;
}

/** Glyph 4. A software factory: pull requests riding a belt, one after another, all one way. */
function beltGlyph(n: number, rand: () => number): V[] {
	const pts: V[] = [];
	alongPath(roundRect(-0.9, 0.3, 0.9, 0.62, 0.16), Math.round(n * 0.3), rand, 0.03, pts);
	for (const x of [-0.6, 0, 0.6]) alongPath(arc(x, 0.46, 0.06, 0, Math.PI * 2, 10), Math.round(n * 0.03), rand, 0.02, pts);
	alongPath([[-0.7, -0.46], [0.78, -0.46]], Math.round(n * 0.08), rand, 0.035, pts);
	head([0.8, -0.46], 1, 0, 0.14, Math.round(n * 0.04), rand, pts);
	// Three boxes on the belt, each a pull request: an outline and a filled mark inside.
	const each = Math.floor((n - pts.length) / 3);
	[-0.6, 0, 0.6].forEach((x, i) => {
		const k = i === 2 ? n - pts.length : each;
		const box = roundRect(x - 0.22, -0.2, x + 0.22, 0.22, 0.05);
		alongPath(box, Math.round(k * 0.62), rand, 0.03, pts);
		fill([[x - 0.09, -0.05], [x + 0.09, -0.05], [x + 0.09, 0.11], [x - 0.09, 0.11]], k - Math.round(k * 0.62), rand, pts);
	});
	return pts;
}

/**
 * Glyph 5. The factory itself: a sawtooth-roofed shed with a smoking chimney and lit windows,
 * and a pull request coming out of its door on a belt.
 */
function factoryGlyph(n: number, rand: () => number): V[] {
	const pts: V[] = [];
	const share = (f: number) => Math.round(n * f);
	// The shed: three sawtooth bays, the right wall open at the bottom where the belt comes out.
	alongPath(
		[[0.28, 0.26], [0.28, -0.02], [-0.1, -0.34], [-0.1, -0.02], [-0.48, -0.34], [-0.48, -0.02], [-0.86, -0.34], [-0.86, 0.62], [0.28, 0.62]],
		share(0.3),
		rand,
		0.03,
		pts,
	);
	// The chimney, rising from the first bay, and its smoke drifting right.
	alongPath([[-0.76, -0.26], [-0.76, -0.72], [-0.6, -0.72], [-0.6, -0.13]], share(0.07), rand, 0.025, pts);
	for (const [x, y, r, f] of [[-0.66, -0.84, 0.06, 0.02], [-0.47, -0.88, 0.08, 0.026], [-0.25, -0.84, 0.1, 0.032]] as const)
		alongPath(arc(x, y, r, 0, Math.PI * 2, 14), share(f), rand, 0.015, pts);
	// Three lit windows, one per bay.
	for (const x of [-0.67, -0.29, 0.09]) fill([[x - 0.11, 0.12], [x + 0.11, 0.12], [x + 0.11, 0.36], [x - 0.11, 0.36]], share(0.055), rand, pts);
	// The belt out of the door, on its rollers.
	alongPath(roundRect(0.3, 0.5, 0.92, 0.66, 0.08), share(0.12), rand, 0.02, pts);
	for (const x of [0.44, 0.61, 0.78]) alongPath(arc(x, 0.58, 0.035, 0, Math.PI * 2, 8), share(0.015), rand, 0.01, pts);
	// The pull request riding it: an outline and a filled mark inside.
	const k = n - pts.length;
	alongPath(roundRect(0.48, 0.2, 0.74, 0.46, 0.04), Math.round(k * 0.6), rand, 0.02, pts);
	fill([[0.56, 0.28], [0.66, 0.28], [0.66, 0.38], [0.56, 0.38]], k - Math.round(k * 0.6), rand, pts);
	return pts;
}

export const GLYPHS = [loopGlyph, terminalGlyph, specGlyph, beltGlyph, factoryGlyph] as const;
/** ?glyph=1..5 picks the agent glyph; DEFAULT_GLYPH is the one shown without it. */
export const DEFAULT_GLYPH = 5;
export function resolveGlyph(value: string | null | undefined): number {
	const g = Number(value);
	return Number.isInteger(g) && g >= 1 && g <= GLYPHS.length ? g : DEFAULT_GLYPH;
}

/** The agents section's shape: one of the glyphs above, bold, with few parts and one direction. */
export function graphShape(n: number, rand: () => number, glyph = DEFAULT_GLYPH): Shape {
	return finish(GLYPHS[glyph - 1](n, rand), n, rand);
}

/** SEO: a magnifier over three lines of results, the first one longer and bolder. */
export function searchShape(n: number, rand: () => number): Shape {
	const pts: V[] = [];
	const [cx, cy, r] = [-0.12, -0.14, 0.5];
	alongPath(arc(cx, cy, r, 0, Math.PI * 2, 48), Math.round(n * 0.34), rand, 0.035, pts);
	alongPath(arc(cx, cy, r - 0.1, 0, Math.PI * 2, 40), Math.round(n * 0.12), rand, 0.02, pts);
	// The handle: thick, out to the lower right.
	for (const o of [-0.05, 0, 0.05]) alongPath([[cx + 0.38 + o, cy + 0.38 - o], [0.78 + o, 0.8 - o]], Math.round(n * 0.07), rand, 0.025, pts);
	// Result lines inside the lens.
	alongPath([[-0.42, -0.26], [0.16, -0.26]], Math.round(n * 0.08), rand, 0.05, pts);
	alongPath([[-0.42, -0.08], [0.06, -0.08]], Math.round(n * 0.05), rand, 0.03, pts);
	alongPath([[-0.42, 0.08], [-0.04, 0.08]], n - pts.length, rand, 0.03, pts);
	return finish(pts, n, rand);
}

/** Web performance: a gauge, a strong rim, the fast end of the dial filled, the needle well into it. */
export function gaugeShape(n: number, rand: () => number): Shape {
	const pts: V[] = [];
	const [cx, cy, r] = [0, 0.34, 0.86];
	alongPath(arc(cx, cy, r, Math.PI, Math.PI * 2, 48), Math.round(n * 0.28), rand, 0.03, pts);
	alongPath(arc(cx, cy, r - 0.1, Math.PI, Math.PI * 2, 40), Math.round(n * 0.14), rand, 0.02, pts);
	// The fast end of the dial, filled in as a band.
	fill([...arc(cx, cy, r - 0.16, Math.PI * 1.66, Math.PI * 2, 16), ...arc(cx, cy, r - 0.34, Math.PI * 2, Math.PI * 1.66, 16)], Math.round(n * 0.16), rand, pts);
	// Three ticks on the slow side.
	for (const f of [0, 0.22, 0.44]) {
		const a = Math.PI * (1 + f);
		alongPath([[cx + Math.cos(a) * (r - 0.18), cy + Math.sin(a) * (r - 0.18)], [cx + Math.cos(a) * (r - 0.32), cy + Math.sin(a) * (r - 0.32)]], Math.round(n * 0.025), rand, 0.025, pts);
	}
	// The needle, the base line and the hub.
	const na = Math.PI * 1.8;
	for (const o of [-0.025, 0.025]) alongPath([[cx - Math.sin(na) * o, cy + Math.cos(na) * o], [cx + Math.cos(na) * (r - 0.24), cy + Math.sin(na) * (r - 0.24)]], Math.round(n * 0.06), rand, 0.02, pts);
	alongPath([[-0.86, cy + 0.04], [0.86, cy + 0.04]], Math.round(n * 0.07), rand, 0.02, pts);
	alongPath(arc(cx, cy, 0.09, 0, Math.PI * 2, 16), n - pts.length, rand, 0.02, pts);
	return finish(pts, n, rand);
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
