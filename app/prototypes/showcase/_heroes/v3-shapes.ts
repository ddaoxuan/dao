/*
 * Dot shapes for hero 3 and the small accents that follow it down the page.
 * The portrait is sampled once at authoring time (v3-face-sample.mjs → v3-face.json);
 * the bag and the agent graph come from plain geometry with the same number of points,
 * so dot i always has a place in each shape and a morph is a per-dot interpolation.
 */

export type FaceSet = { desktop: number[]; mobile: number[] };
export type FaceData = { light: FaceSet; dark: FaceSet };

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

/**
 * An agent loop: one agent node calling three tools, an edge to each, and a looping arrow
 * over the agent (it calls, reads the result, and goes again). Four nodes, nothing more,
 * so it reads at the size of an icon.
 */
export function graphShape(n: number, rand: () => number): Shape {
	const agent: [number, number, number] = [0, -0.2, 0.26];
	const tools: [number, number, number][] = [
		[-0.72, 0.62, 0.15],
		[0, 0.78, 0.15],
		[0.72, 0.62, 0.15],
	];
	const pts: V[] = [];
	const [ax, ay, ar] = agent;
	// Edges, rim to rim, each with a small arrowhead at the tool end.
	tools.forEach(([tx, ty, tr]) => {
		const l = Math.hypot(tx - ax, ty - ay);
		const ux = (tx - ax) / l;
		const uy = (ty - ay) / l;
		const a: V = [ax + ux * (ar + 0.06), ay + uy * (ar + 0.06)];
		const b: V = [tx - ux * (tr + 0.06), ty - uy * (tr + 0.06)];
		alongPath([a, b], Math.round(n * 0.07), rand, 0.01, pts);
		const head = 0.11;
		const back: V = [b[0] - ux * head, b[1] - uy * head];
		alongPath([[back[0] - uy * head * 0.7, back[1] + ux * head * 0.7], b, [back[0] + uy * head * 0.7, back[1] - ux * head * 0.7]], Math.round(n * 0.025), rand, 0.008, pts);
	});
	// The loop: most of a circle above the agent, leaving and re-entering it, with an arrowhead.
	const lr = 0.24;
	const lcy = ay - ar - lr * 0.55;
	const from = Math.PI * 0.72;
	const to = Math.PI * 2.28;
	alongPath(arc(0, lcy, lr, from, to, 40), Math.round(n * 0.13), rand, 0.01, pts);
	const tip: V = [Math.cos(to) * lr, lcy + Math.sin(to) * lr];
	const tan: V = [-Math.sin(to), Math.cos(to)];
	const h = 0.1;
	alongPath(
		[
			[tip[0] - tan[0] * h - tan[1] * h * 0.7, tip[1] - tan[1] * h + tan[0] * h * 0.7],
			tip,
			[tip[0] - tan[0] * h + tan[1] * h * 0.7, tip[1] - tan[1] * h - tan[0] * h * 0.7],
		],
		Math.round(n * 0.03),
		rand,
		0.008,
		pts,
	);
	// Nodes: the agent a filled disc with a rim; the tools rounded squares, rim only plus a dot.
	const rest = n - pts.length;
	const agentK = Math.round(rest * 0.56);
	alongPath(arc(ax, ay, ar, 0, Math.PI * 2, 40), Math.round(agentK * 0.42), rand, 0.01, pts);
	fill(arc(ax, ay, ar * 0.7, 0, Math.PI * 2, 32), agentK - Math.round(agentK * 0.42), rand, pts);
	const each = Math.floor((n - pts.length) / 3);
	tools.forEach(([tx, ty, tr], i) => {
		const k = i === 2 ? n - pts.length : each;
		const s = tr;
		alongPath(
			[
				[tx - s, ty - s],
				[tx + s, ty - s],
				[tx + s, ty + s],
				[tx - s, ty + s],
				[tx - s, ty - s],
			],
			Math.round(k * 0.75),
			rand,
			0.01,
			pts,
		);
		inDisc(tx, ty, s * 0.35, k - Math.round(k * 0.75), rand, pts);
	});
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
