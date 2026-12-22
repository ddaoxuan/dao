/*
 * The pictures in the link previews, as coarse dot grids. A preview is shown as a small square beside the page's
 * title, about 120 pixels wide, where the site's fine particles would vanish. So each picture is re-drawn on a grid
 * of about 30 cells, one dot per cell, sized by how much of the picture falls in it: a halftone of the same data
 * the page draws. Colours are tone names here; `_lib/og.tsx` turns them into the graphite tokens.
 */

/** name: the light dots; ink: the quiet ones; signal: the ochre accent. */
export type Tone = "name" | "ink" | "signal";

/** One dot of a source picture, in any units. */
export type Mark = { x: number; y: number; r: number; tone: Tone; opacity?: number };

/** One grid cell's dot: its tone, its size as a share of the cell, and its opacity (ink defaults to quiet). */
type Cell = { tone: Tone; size: number; opacity?: number };
export type Grid = (Cell | null)[][];

const blank = (cols: number, rows: number): Grid =>
	Array.from({ length: rows }, () => Array.from({ length: cols }, () => null));

/** The square around a picture's marks, trimmed of strays, so every picture fills its preview alike. */
function bounds(marks: Mark[], pad: number) {
	const at = (values: number[], p: number) => values.sort((a, b) => a - b)[Math.floor((values.length - 1) * p)];
	const xs = marks.map((m) => m.x);
	const ys = marks.map((m) => m.y);
	const [x0, x1, y0, y1] = [at([...xs], 0.005), at([...xs], 0.995), at([...ys], 0.005), at([...ys], 0.995)];
	const side = Math.max(x1 - x0, y1 - y0) * (1 + pad * 2);
	return { x: (x0 + x1) / 2 - side / 2, y: (y0 + y1) / 2 - side / 2, side };
}

/**
 * A halftone of a picture on a `cols`-wide square grid. Each cell sums the area of the marks that fall in it; its dot
 * grows with that coverage (scaled so the fullest tenth of cells is full, times `gain`) and takes the tone that
 * dominates it. Ochre wins from 28%, since on the site it is the accent a few dots carry.
 */
export function halftone(
	marks: Mark[],
	cols: number,
	gain = 1,
	pad = 0.04,
	box: { x: number; y: number; side: number } = bounds(marks, pad),
): Grid {
	const pitch = box.side / cols;
	const sums = Array.from({ length: cols }, () => Array.from({ length: cols }, () => ({ name: 0, ink: 0, signal: 0 })));
	for (const mark of marks) {
		const cx = Math.floor((mark.x - box.x) / pitch);
		const cy = Math.floor((mark.y - box.y) / pitch);
		if (cx < 0 || cy < 0 || cx >= cols || cy >= cols) continue;
		sums[cy][cx][mark.tone] += Math.PI * mark.r * mark.r * (mark.opacity ?? 1);
	}
	const totals = sums
		.flat()
		.map((s) => s.name + s.ink + s.signal)
		.filter((t) => t > 0)
		.sort((a, b) => a - b);
	const full = totals[Math.floor(totals.length * 0.9)] ?? 1;
	return sums.map((row) =>
		row.map((s) => {
			const total = s.name + s.ink + s.signal;
			if (total <= full * 0.04) return null;
			const tone: Tone = s.signal > total * 0.28 ? "signal" : s.name >= s.ink ? "name" : "ink";
			return { tone, size: Math.max(0.28, Math.min(1, Math.sqrt((total / full) * gain))) };
		}),
	);
}

/** Whether a point lies inside a polygon (even-odd). */
function inside(px: number, py: number, poly: number[][]) {
	let hit = false;
	for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
		const [xi, yi] = poly[i];
		const [xj, yj] = poly[j];
		if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) hit = !hit;
	}
	return hit;
}

/**
 * Cubes in isometric view, fitted to an N-cell grid. Each face is inset towards its centre so a dark seam parts it
 * from its neighbours, and the faces take three tones (the top light, the left side mid, the right side dark) so
 * each cube reads as solid at thumbnail size. Nearer cubes are drawn last and hide what is behind them.
 */
function cubes(spec: { at: [number, number, number]; accent?: boolean }[], N = 40, inset = 0.07, fill = 0.82): Grid {
	const grid = blank(N, N);
	const unit = (x: number, y: number, z: number) => [(x - y) * 0.866, (x + y) * 0.5 - z];
	const corners = spec.flatMap(({ at: [x, y, z] }) =>
		[0, 1].flatMap((a) => [0, 1].flatMap((b) => [0, 1].map((c) => unit(x + a, y + b, z + c)))),
	);
	const xs = corners.map((p) => p[0]);
	const ys = corners.map((p) => p[1]);
	const s = (N * fill) / Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
	const cx = N / 2 - ((Math.min(...xs) + Math.max(...xs)) / 2) * s;
	const cy = N / 2 - ((Math.min(...ys) + Math.max(...ys)) / 2) * s;
	const iso = (x: number, y: number, z: number) => {
		const [u, v] = unit(x, y, z);
		return [cx + u * s, cy + v * s];
	};
	const shrink = (poly: number[][]) => {
		const mx = poly.reduce((a, p) => a + p[0], 0) / poly.length;
		const my = poly.reduce((a, p) => a + p[1], 0) / poly.length;
		return poly.map(([x, y]) => [x + (mx - x) * inset, y + (my - y) * inset]);
	};
	const faces: { poly: number[][]; cell: Cell | null }[] = [];
	const order = [...spec].sort((a, b) => a.at[0] + a.at[1] + a.at[2] - (b.at[0] + b.at[1] + b.at[2]));
	for (const {
		at: [x, y, z],
		accent,
	} of order) {
		faces.push({
			poly: [
				iso(x, y, z + 1),
				iso(x + 1, y, z + 1),
				iso(x + 1, y, z),
				iso(x + 1, y + 1, z),
				iso(x, y + 1, z),
				iso(x, y + 1, z + 1),
			],
			cell: null,
		});
		faces.push({
			poly: shrink([iso(x, y + 1, z + 1), iso(x + 1, y + 1, z + 1), iso(x + 1, y + 1, z), iso(x, y + 1, z)]),
			cell: { tone: "ink", size: 0.62, opacity: 0.85 },
		});
		faces.push({
			poly: shrink([iso(x + 1, y, z + 1), iso(x + 1, y + 1, z + 1), iso(x + 1, y + 1, z), iso(x + 1, y, z)]),
			cell: { tone: "ink", size: 0.4, opacity: 0.45 },
		});
		faces.push({
			poly: shrink([iso(x, y, z + 1), iso(x + 1, y, z + 1), iso(x + 1, y + 1, z + 1), iso(x, y + 1, z + 1)]),
			cell: { tone: accent ? "signal" : "name", size: 0.85 },
		});
	}
	for (const face of faces)
		for (let y = 0; y < N; y++)
			for (let x = 0; x < N; x++) if (inside(x + 0.5, y + 0.5, face.poly)) grid[y][x] = face.cell;
	return grid;
}

/** /projects: things built as blocks. Three cubes in an L and one on top, its top in ochre: the newest. */
export const blocks = () =>
	cubes([{ at: [0, 1.15, 0] }, { at: [1.15, 0, 0] }, { at: [0, 0, 0] }, { at: [0, 0, 1.15], accent: true }]);

/** The dump: a short note as rows of dots, a title, a few lines of text and one phrase in ochre. */
export function note(): Grid {
	const grid = blank(24, 24);
	const row = (y: number, from: number, length: number, cell: Cell) => {
		for (let x = from; x < from + length; x++) grid[y][x] = cell;
	};
	row(4, 3, 12, { tone: "name", size: 0.95 });
	row(5, 3, 12, { tone: "name", size: 0.95 });
	for (const [y, length] of [
		[9, 18],
		[11, 16],
		[13, 18],
		[15, 11],
		[18, 17],
		[20, 9],
	])
		row(y, 3, length, { tone: "ink", size: 0.55, opacity: 0.7 });
	row(13, 9, 6, { tone: "signal", size: 0.7 });
	return grid;
}

/**
 * places-visited: a globe, lit from the upper left, with a parallel and a meridian in ink and a pin in ochre. Plain
 * geometry: the preview claims no country.
 */
export function globe(N = 30): Grid {
	const grid = blank(N, N);
	const r = N * 0.42;
	const c = N / 2;
	for (let y = 0; y < N; y++)
		for (let x = 0; x < N; x++) {
			const u = (x + 0.5 - c) / r;
			const v = (y + 0.5 - c) / r;
			const d = u * u + v * v;
			if (d > 1) continue;
			const w = Math.sqrt(1 - d);
			const light = Math.max(0, -u * 0.5 - v * 0.45 + w * 0.75);
			// A parallel (the equator, tilted) and a meridian, where the surface crosses them.
			const line = Math.abs(v - 0.28 * w + 0.05) < 0.06 || Math.abs(u - 0.32 * w) < 0.06;
			grid[y][x] = line
				? { tone: "ink", size: 0.45, opacity: 0.6 }
				: { tone: "name", size: 0.3 + light * 0.6, opacity: 0.55 + light * 0.45 };
		}
	// The pin: a head of three by three over a stem, cleared around so it stands off the surface.
	const pin = { x: Math.round(c - r * 0.25), y: Math.round(c - r * 0.55) };
	for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 5; dy++) grid[pin.y + dy][pin.x + dx] = null;
	for (let dx = -1; dx <= 1; dx++)
		for (let dy = -1; dy <= 1; dy++) grid[pin.y + dy][pin.x + dx] = { tone: "signal", size: 1 };
	for (let dy = 2; dy <= 4; dy++) grid[pin.y + dy][pin.x] = { tone: "signal", size: 0.5 };
	return grid;
}

/*
 * A role's preview: the pager prompt, `$ <mark> ▌`. The prompt is quiet, the cursor is the one ochre touch, and the
 * mark between them is the company's real logo, kept whole and laid over the dots by `_lib/og.tsx`, or, for a company
 * with no logo, its monogram in dots. Every role shares the frame and its scale, so the three read as one set.
 */

type Point = [number, number];
/** A glyph in cap-height units (cap height 1, y down): strokes of width STROKE, and filled polygons. */
type Glyph = { w: number; strokes?: Point[][]; fills?: Point[][] };
const STROKE = 0.2;

const arc = (cx: number, cy: number, rx: number, ry: number, from: number, to: number, steps = 24): Point[] =>
	Array.from({ length: steps + 1 }, (_, i) => {
		const angle = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
		return [cx + rx * Math.cos(angle), cy + ry * Math.sin(angle)];
	});

const GLYPHS: Record<string, Glyph> = {
	$: {
		w: 0.6,
		strokes: [
			[...arc(0.3, 0.28, 0.28, 0.23, -20, -270), ...arc(0.3, 0.73, 0.28, 0.24, -90, 160)],
			[
				[0.3, -0.12],
				[0.3, 1.12],
			],
		],
	},
	"▌": {
		w: 0.5,
		fills: [
			[
				[0, -0.1],
				[0.5, -0.1],
				[0.5, 1.1],
				[0, 1.1],
			],
		],
	},
	D: {
		w: 0.66,
		strokes: [
			[
				[0, 0],
				[0, 1],
			],
			[[0, 0], [0.24, 0], ...arc(0.24, 0.5, 0.42, 0.5, -90, 90), [0, 1]],
		],
	},
	Z: {
		w: 0.62,
		strokes: [
			[
				[0, 0],
				[0.62, 0],
				[0, 1],
				[0.62, 1],
			],
		],
	},
};

function nearSegment(px: number, py: number, [ax, ay]: Point, [bx, by]: Point): boolean {
	const [dx, dy] = [bx - ax, by - ay];
	const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
	return Math.hypot(px - (ax + t * dx), py - (ay + t * dy)) <= STROKE / 2;
}

function inGlyph(glyph: Glyph, x: number, y: number): boolean {
	const strokes = glyph.strokes ?? [];
	return (
		strokes.some((line) => line.slice(1).some((end, i) => nearSegment(x, y, line[i], end))) ||
		(glyph.fills ?? []).some((poly) => inside(x, y, poly))
	);
}

/** What stands between the prompt and the cursor: a logo's width and height in cap heights, or letters in dots. */
export type PromptMark = { logo: { width: number; height: number } } | { monogram: string };
/** Where the logo goes, in grid cells from the top left. */
export type Slot = { x: number; y: number; w: number; h: number };

const PROMPT_COLS = 44;
/** Half the frame's side, in cap heights: wide enough for the widest mark, VED's badge. */
const PROMPT_HALF = 2.8;

export function prompt(mark: PromptMark): { grid: Grid; slot: Slot | null } {
	const placed: { glyph: Glyph; x: number; tone: Tone; opacity?: number }[] = [];
	let x = 0;
	const put = (char: string, tone: Tone, gap: number, opacity?: number) => {
		placed.push({ glyph: GLYPHS[char], x, tone, opacity });
		x += GLYPHS[char].w + gap;
	};
	put("$", "ink", 0.5, 0.45);
	let logoAt: number | null = null;
	if ("logo" in mark) {
		logoAt = x;
		x += mark.logo.width + 0.3;
	} else {
		for (const char of mark.monogram) put(char, "name", 0.3);
	}
	x += 0.3;
	put("▌", "signal", 0);
	// Centre the run on the origin, then sample it on a fine lattice: the marks halftone() turns into the grid.
	const [ox, oy] = [-x / 2, -0.5];
	const step = 0.012;
	const marks: Mark[] = [];
	for (let y = -0.2; y <= 1.2; y += step) {
		for (let px = 0; px <= x; px += step) {
			const hit = placed.find((item) => inGlyph(item.glyph, px - item.x, y));
			if (hit) marks.push({ x: px + ox, y: y + oy, r: 1, tone: hit.tone, opacity: hit.opacity });
		}
	}
	const box = { x: -PROMPT_HALF, y: -PROMPT_HALF, side: PROMPT_HALF * 2 };
	const grid = halftone(marks, PROMPT_COLS, 1.2, 0, box);
	if (logoAt === null || !("logo" in mark)) return { grid, slot: null };
	const pitch = box.side / PROMPT_COLS;
	const { width, height } = mark.logo;
	return {
		grid,
		slot: { x: (logoAt + ox - box.x) / pitch, y: (-height / 2 - box.y) / pitch, w: width / pitch, h: height / pitch },
	};
}
