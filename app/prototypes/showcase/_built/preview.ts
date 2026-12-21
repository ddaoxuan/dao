import type { Mark } from "../_lib/card-grid";
import { mulberry32 } from "../_lib/dots";
import kayakData from "./kayak.json";
import { unpack } from "./kayak";
import { CATEGORIES, LISTINGS, START } from "./listings";
import { REST, wokParts } from "./wok-parts";

/*
 * The miniatures in "Things I've built", still, for the link previews. Each comes from the same data and seeds as
 * its canvas; units are the canvas's own, since the preview fits every picture to its square.
 */

/** enterprise-commerce's kayak at rest: bright hull in name, the rest of the hull ochre, the shadow quiet ink. */
export function kayakMarks(): Mark[] {
	const kayak = unpack(kayakData.big);
	const rand = mulberry32(3);
	const marks: Mark[] = [];
	for (let i = 0; i < kayak.n; i++) {
		// The same draws in the same order as the storefront, so each dot keeps its colour.
		const bright = kayak.hull[i] && kayak.tone[i] > 0.72 + 0.35 * rand();
		rand();
		rand();
		rand();
		const r = kayak.hull[i] ? 1.3 + kayak.tone[i] * 1.1 : 1.35;
		marks.push({
			x: kayak.x[i],
			y: kayak.y[i],
			r,
			tone: kayak.hull[i] ? (bright ? "name" : "signal") : "ink",
			opacity: kayak.hull[i] ? 1 : 0.45,
		});
	}
	return marks;
}

/** ListedAI's directory with its opening category picked: its listings stacked first in ochre, then the rest in ink. */
export function listedMarks(): Mark[] {
	const hits = CATEGORIES.find((category) => category.name === START)?.count ?? 0;
	// As many lanes as columns, so the directory fills a square, as it does in its box on the page.
	const lanes = Math.ceil(Math.sqrt(LISTINGS));
	const restFrom = Math.ceil(hits / lanes) + 2;
	return Array.from({ length: LISTINGS }, (_, i) => {
		const hit = i < hits;
		const slot = hit ? i : i - hits;
		const x = Math.floor(slot / lanes) + (hit ? 0 : restFrom);
		return { x, y: slot % lanes, r: hit ? 0.34 : 0.15, tone: hit ? "signal" : "ink", opacity: hit ? 1 : 0.7 };
	});
}

/** Smaki Azji's wok with the noodles lifted out of it, still: the shell and handle in ink, the rim light, the noodles ochre. */
export function wokMarks(): Mark[] {
	const { shell, rim, keel, handle, pile, strands } = wokParts();
	const marks: Mark[] = [];
	const add = (points: number[], step: number, r: (i: number) => number, tone: Mark["tone"], opacity = 1) => {
		for (let i = 0; i < points.length; i += step)
			marks.push({ x: points[i], y: points[i + 1], r: r(i), tone, opacity });
	};
	add(shell, 3, (i) => shell[i + 2], "ink", 0.6);
	add(handle, 2, () => 0.85, "ink", 0.6);
	add(keel, 2, () => 0.7, "ink", 0.6);
	add(rim, 2, () => 1, "name");
	for (const path of pile) add(path, 2, () => 1.15, "signal");
	for (const s of strands) {
		const ax = REST.x + s.hold;
		const ay = REST.y + 0.1 - ((s.hold + 0.3) / 1.15) * 0.34;
		const mx = (ax * 0.8 + s.foot * 1.2) / 2;
		const my = (ay + s.footY) / 2 + 0.16;
		for (let i = 0; i <= 56; i++) {
			const t = i / 56;
			const q = 1 - t;
			const x = q * q * ax + 2 * q * t * mx + t * t * s.foot + Math.sin(t * 9 + s.phase) * s.wave * (0.4 + t);
			const y = q * q * ay + 2 * q * t * my + t * t * s.footY;
			marks.push({ x, y, r: 1.15, tone: "signal" });
		}
	}
	// The chopsticks, two light strokes over the noodles.
	for (const gap of [-0.035, 0.045])
		for (let i = 0; i < 84; i++) {
			const t = i / 83;
			marks.push({
				x: REST.x - 0.3 + t * 1.15,
				y: REST.y + 0.07 - t * 0.38 + gap * (1 + t * 1.4),
				r: 0.8,
				tone: "name",
			});
		}
	return marks;
}

/**
 * land-visualizer's sample plan, "Dom z ogrodem" (lib/planner/model.ts in ddaoxuan/land-visualizer): a 40 × 60 m plot,
 * one dot per metre like the app's icon. The lawn quiet, each element light, the house ochre, the boundary every
 * half metre.
 */
const PLOT = { w: 40, h: 60 };
const ELEMENTS = [
	{ w: 12, h: 10, x: 14, y: 8, house: true },
	{ w: 12, h: 4, x: 14, y: 18 },
	{ w: 10, h: 8, x: 3, y: 30 },
	{ w: 14, h: 12, x: 20, y: 40 },
	{ w: 4, h: 6, x: 4, y: 44 },
	{ w: 6, h: 6, x: 28, y: 8 },
	{ w: 4, h: 8, x: 29, y: 0 },
	{ w: 5, h: 3.5, x: 3, y: 13 },
];

export function landMarks(): Mark[] {
	const marks: Mark[] = [];
	for (let v = 0.5; v < PLOT.h; v += 1)
		for (let u = 0.5; u < PLOT.w; u += 1) {
			const hit = ELEMENTS.find((e) => u >= e.x && u < e.x + e.w && v >= e.y && v < e.y + e.h);
			marks.push({
				x: u,
				y: v,
				r: hit ? 0.3 : 0.13,
				tone: hit?.house ? "signal" : hit ? "name" : "ink",
				opacity: hit ? (hit.house ? 1 : 0.9) : 0.32,
			});
		}
	for (let u = 0; u <= PLOT.w; u += 0.5) for (const v of [0, PLOT.h]) marks.push({ x: u, y: v, r: 0.21, tone: "name" });
	for (let v = 0.5; v < PLOT.h; v += 0.5)
		for (const u of [0, PLOT.w]) marks.push({ x: u, y: v, r: 0.21, tone: "name" });
	return marks;
}
