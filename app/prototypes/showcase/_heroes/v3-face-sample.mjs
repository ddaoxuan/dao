/*
 * Samples the portrait into the stippled face for hero 3, once, at authoring time:
 *   node app/prototypes/showcase/_heroes/v3-face-sample.mjs
 * writes v3-face.json next to it. Re-run only when the portrait changes.
 *
 * Weighted Voronoi stippling (Secord 2002): a density map from the photo, points
 * seeded by rejection sampling, then Lloyd-relaxed toward density-weighted cell
 * centroids so the dots space out evenly where the tone is flat.
 * Two tones: "light" (light dots on a dark field: density follows the skin) and
 * "dark" (dark dots on a light field: density follows hair and shadow).
 * Output: per tone and size, flat [x, y, t, …] with x, y in thousandths of the unit
 * square (y spans -1000..1000) and t a 0..9 local tone used for the dot radius.
 * Decoding uses sharp, which Next already ships for image optimisation; no new dependency.
 */
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(createRequire(import.meta.url).resolve("next/package.json"));
const sharp = require("sharp");

export const COUNTS = { desktop: 2400, mobile: 1500 };

const SIZE = 460;
// Head and shoulders, traced by hand on the 460×460 portrait (the background is a busy hedge).
const SILHOUETTE = [
	[50, 422], [57, 395], [68, 355], [92, 315], [120, 285], [145, 268], [150, 245], [148, 222], [140, 200], [132, 170],
	[128, 135], [130, 100], [138, 72], [152, 48], [175, 30], [205, 19], [240, 16], [272, 22], [296, 32], [316, 46],
	[329, 64], [334, 85], [336, 110], [339, 140], [338, 160], [344, 182], [340, 196], [328, 203], [334, 218], [331, 232],
	[326, 248], [318, 262], [302, 272], [285, 280], [270, 292], [278, 330], [300, 370], [322, 410], [327, 422],
];
// Crop and unit mapping: y runs -1..1 over the crop's height.
const CX = 222;
const CY = 218;
const UNIT = 204;

function inPoly(x, y, poly) {
	let inside = false;
	for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
		const [xi, yi] = poly[i];
		const [xj, yj] = poly[j];
		if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
	}
	return inside;
}

function blur(src, r) {
	const tmp = new Float32Array(src.length);
	const out = new Float32Array(src.length);
	for (let y = 0; y < SIZE; y++)
		for (let x = 0; x < SIZE; x++) {
			let s = 0;
			let c = 0;
			for (let k = -r; k <= r; k++) {
				const xx = x + k;
				if (xx >= 0 && xx < SIZE) {
					s += src[y * SIZE + xx];
					c++;
				}
			}
			tmp[y * SIZE + x] = s / c;
		}
	for (let y = 0; y < SIZE; y++)
		for (let x = 0; x < SIZE; x++) {
			let s = 0;
			let c = 0;
			for (let k = -r; k <= r; k++) {
				const yy = y + k;
				if (yy >= 0 && yy < SIZE) {
					s += tmp[yy * SIZE + x];
					c++;
				}
			}
			out[y * SIZE + x] = s / c;
		}
	return out;
}

function percentile(values, p) {
	const sorted = Float32Array.from(values).sort();
	return sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))];
}

function mulberry32(seed) {
	let a = seed;
	return () => {
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

const smooth = (a, b, v) => {
	const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
	return t * t * (3 - 2 * t);
};

// Value noise on a hashed lattice, a few octaves: the ragged edge of the hair and the shoulders.
function hash(x, y) {
	let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
	h = Math.imul(h ^ (h >>> 13), 1274126177);
	return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function noise(x, y) {
	const xi = Math.floor(x);
	const yi = Math.floor(y);
	const fx = x - xi;
	const fy = y - yi;
	const u = fx * fx * (3 - 2 * fx);
	const v = fy * fy * (3 - 2 * fy);
	const a = hash(xi, yi);
	const b = hash(xi + 1, yi);
	const c = hash(xi, yi + 1);
	const d = hash(xi + 1, yi + 1);
	return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const fbm = (x, y) => (noise(x, y) * 4 + noise(x * 2.1, y * 2.1) * 2 + noise(x * 4.3, y * 4.3)) / 7;

/** Distance from (x, y) to the silhouette, negative inside. */
function signedDistance(x, y) {
	let best = Infinity;
	for (let i = 0, j = SILHOUETTE.length - 1; i < SILHOUETTE.length; j = i++) {
		const [ax, ay] = SILHOUETTE[j];
		const [bx, by] = SILHOUETTE[i];
		const dx = bx - ax;
		const dy = by - ay;
		const t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
		best = Math.min(best, Math.hypot(x - ax - dx * t, y - ay - dy * t));
	}
	return inPoly(x, y, SILHOUETTE) ? -best : best;
}

// The features (brow, eye, nose, mouth), traced on the portrait: an ellipse that eases in, where
// the sampling runs off the sharp image and follows its edges instead of the soft tone.
const FX = 318;
const FY = 222;
const FRX = 64;
const FRY = 94;

// Head centre, for the hair's radial strands.
const HX = 232;
const HY = 128;

async function load() {
	const { data } = await sharp(join(here, "../_images/portrait.jpg")).resize(SIZE, SIZE).greyscale().raw().toBuffer({ resolveWithObject: true });
	const lum = new Float32Array(SIZE * SIZE);
	for (let i = 0; i < lum.length; i++) lum[i] = (data[i] / 255) ** 2.2; // to linear light
	const hard = new Float32Array(SIZE * SIZE);
	// The soft figure: a ragged, feathered edge instead of a clean contour. Around the hair the edge
	// breaks into tufts along the radial direction and thins out past the line; the shoulders get a
	// gentler wobble; the face profile (brow, nose, lips, chin) keeps a crisp edge so it stays him.
	const mask = new Float32Array(SIZE * SIZE);
	const hair = new Float32Array(SIZE * SIZE); // 0..1, how much this edge region is hair
	const strays = new Float32Array(SIZE * SIZE); // sparse fuzz just past the hairline
	const loose = new Float32Array(SIZE * SIZE); // how far a dot here may wander after relaxing
	const crisp = new Float32Array(SIZE * SIZE); // where the edge stays a drawn line: the face profile
	const rim = new Float32Array(SIZE * SIZE); // a soft band just inside the ragged edge
	const streak = new Float32Array(SIZE * SIZE); // clumps of hair, long along the radial direction
	const feat = new Float32Array(SIZE * SIZE); // 0..1, the facial features
	for (let y = 0; y < SIZE; y++)
		for (let x = 0; x < SIZE; x++) {
			const i = y * SIZE + x;
			const px = x + 0.5;
			const py = y + 0.5;
			hard[i] = inPoly(px, py, SILHOUETTE) ? 1 : 0;
			const sd = signedDistance(px, py);
			const profile = smooth(296, 318, x) * smooth(98, 116, y) * smooth(292, 276, y);
			const hairZone = smooth(228, 182, y) * (1 - profile);
			const shoulder = smooth(250, 300, y) * (1 - profile);
			const dx = px - HX;
			const dy = py - HY;
			const phi = Math.atan2(-dx, -dy); // seam straight down, under the chin
			const r = Math.hypot(dx, dy);
			const tufts = (fbm(phi * 6 + 11, r / 34) - 0.5) * 2;
			const strands = (noise(phi * 26 + 3, r / 9) - 0.5) * 2;
			const wobble = (fbm(px / 38 + 40, py / 38) - 0.5) * 2;
			const off = hairZone * (tufts * 8 + strands * 4 + 3) + shoulder * wobble * 6;
			const feather = 3 + hairZone * 13 + shoulder * 8;
			const t = sd - off;
			mask[i] = 1 - smooth(-feather / 2, feather / 2, t);
			hair[i] = hairZone;
			feat[i] = smooth(1.55, 0.75, Math.hypot((px - FX) / FRX, (py - FY) / FRY));
			streak[i] = smooth(0.22, 0.82, fbm(phi * 15 + 5, r / 13));
			crisp[i] = profile;
			rim[i] = Math.exp(-(((t + feather * 0.6) / (feather * 0.7 + 2)) ** 2));
			if (t > 0 && hairZone > 0.05) strays[i] = hairZone * Math.exp(-t / 9) * smooth(0.45, 0.8, noise(phi * 40 + 7, r / 6));
			loose[i] = hairZone * smooth(-40, -6, t) * 3.4 + shoulder * smooth(-20, 0, t) * 1.6;
		}
	return { lum, mask, outlineMask: blur(hard, 2), hair, strays, loose, crisp, rim, streak, feat };
}

function densities({ lum, mask, outlineMask, hair, strays, crisp, rim, streak, feat }) {
	const soft = blur(lum, 1);
	// Fine local contrast: the strands and sheen in the hair.
	const coarse = blur(lum, 3);
	const detail = lum.map((v, i) => Math.abs(v - coarse[i]));
	const detailHi = percentile(detail.filter((_, i) => hair[i] > 0.5 && mask[i] > 0.5), 0.9);
	// Contrast normalisation inside the figure only, so the hedge does not set the range.
	const inside = [];
	for (let i = 0; i < soft.length; i++) if (mask[i] > 0.5) inside.push(soft[i]);
	const lo = percentile(inside, 0.03);
	const hi = percentile(inside, 0.985);
	const norm = soft.map((v) => Math.min(1, Math.max(0, (v - lo) / (hi - lo))));
	// Edges: features (eye, ear, lips, jaw) and the silhouette itself.
	const edge = new Float32Array(SIZE * SIZE);
	const outline = new Float32Array(SIZE * SIZE);
	const g = blur(norm, 1);
	for (let y = 1; y < SIZE - 1; y++)
		for (let x = 1; x < SIZE - 1; x++) {
			const i = y * SIZE + x;
			const gx = g[i + 1] - g[i - 1] + 0.5 * (g[i + 1 - SIZE] - g[i - 1 - SIZE] + g[i + 1 + SIZE] - g[i - 1 + SIZE]);
			const gy = g[i + SIZE] - g[i - SIZE] + 0.5 * (g[i + SIZE - 1] - g[i - SIZE - 1] + g[i + SIZE + 1] - g[i - SIZE + 1]);
			edge[i] = Math.hypot(gx, gy);
			outline[i] = Math.hypot(outlineMask[i + 1] - outlineMask[i - 1], outlineMask[i + SIZE] - outlineMask[i - SIZE]) * crisp[i];
		}
	const edgeHi = percentile(edge.filter((_, i) => mask[i] > 0.5), 0.97);
	const outHi = percentile(outline.filter((v) => v > 0.01), 0.9);
	// The features run off the unblurred image: its tone with the local contrast pushed up (the eye,
	// the nostril and the line of the lips go dark against the skin), and its fine edges.
	const inFeat = [];
	for (let i = 0; i < lum.length; i++) if (feat[i] > 0.5 && mask[i] > 0.5) inFeat.push(lum[i]);
	const flo = percentile(inFeat, 0.02);
	const fhi = percentile(inFeat, 0.98);
	const sharpTone = lum.map((v) => Math.min(1, Math.max(0, (v - flo) / (fhi - flo))));
	const around = blur(sharpTone, 6);
	const fine = new Float32Array(SIZE * SIZE);
	for (let y = 1; y < SIZE - 1; y++)
		for (let x = 1; x < SIZE - 1; x++) {
			const i = y * SIZE + x;
			const gx = sharpTone[i + 1] - sharpTone[i - 1] + 0.5 * (sharpTone[i + 1 - SIZE] - sharpTone[i - 1 - SIZE] + sharpTone[i + 1 + SIZE] - sharpTone[i - 1 + SIZE]);
			const gy = sharpTone[i + SIZE] - sharpTone[i - SIZE] + 0.5 * (sharpTone[i + SIZE - 1] - sharpTone[i - SIZE - 1] + sharpTone[i + SIZE + 1] - sharpTone[i - SIZE + 1]);
			fine[i] = Math.hypot(gx, gy);
		}
	const fineHi = percentile(fine.filter((_, i) => feat[i] > 0.5 && mask[i] > 0.5), 0.92);
	const make = (tone) => {
		const d = new Float32Array(SIZE * SIZE);
		for (let y = 0; y < SIZE; y++)
			for (let x = 0; x < SIZE; x++) {
				const i = y * SIZE + x;
				const m = mask[i] * smooth(426, 392, y); // the crop fades out instead of ending on a ruled row
				const st = strays[i];
				if (m <= 0.01 && st <= 0.01) continue;
				const v = norm[i];
				const e = Math.min(1, edge[i] / edgeHi) * smooth(300, 250, y); // face features only, not sweater folds
				const o = Math.min(1, outline[i] / outHi) * smooth(420, 404, y); // no rule along the crop
				// The shoulders thin out toward the bottom so the face carries the weight.
				const fade = 1 - (tone === "light" ? 0.65 : 0.8) * smooth(290, 422, y);
				// The dot density we want: light dots follow the light (skin), dark dots the dark (hair,
				// shadow). Dark dots draw the masses lighter and the features harder, more like a pen
				// drawing, or the big dark hair and sweater swallow the face.
				// Hair: on a dark field the light dots would leave it empty (it is dark), so the hair mass gets
				// its own sparse grain from the strands and sheen, thinning toward its ragged edge.
				const tex = Math.min(1, detail[i] / detailHi);
				const h = hair[i] * smooth(0.45, 0.15, v);
				let body =
					tone === "light"
						? Math.max(0.1 + 0.9 * v ** 0.9 + e * 0.45, h * (0.2 + 0.55 * streak[i] + 0.3 * tex))
						: (0.04 + 0.6 * Math.max(0, 1 - v ** 0.6 * 1.2) ** 1.3) * (1 - h * 0.25 + h * 0.45 * streak[i]) + h * 0.15 * tex + e * 0.75;
				// The features: crisp tone and edges, in place of the soft body.
				const f = feat[i];
				if (f > 0) {
					const lv = Math.min(1, Math.max(0, sharpTone[i] + 1.3 * (sharpTone[i] - around[i])));
					const fe = Math.min(1, fine[i] / fineHi);
					const crispBody = 1.4 * (tone === "light" ? 0.06 + 0.8 * lv ** 1.4 + fe * 0.9 : 0.06 + 0.8 * (1 - lv) ** 1.4 + fe * 0.9);
					body = body * (1 - f) + crispBody * f;
				}
				// A soft, wide band inside the edge keeps the shoulders readable on the dark field without a ruled line.
				const band = tone === "light" ? rim[i] * 0.28 * (1 - hair[i]) * smooth(420, 400, y) : 0;
				const want = Math.min(1.2 + feat[i] * 0.9, body * fade * m + o * 0.5 + band * m + st * (tone === "light" ? 0.45 : 0.55));
				// Lloyd relaxation settles to a dot density of about sqrt(weight), so square it.
				d[i] = want * want;
			}
		return d;
	};
	return { light: make("light"), dark: make("dark") };
}

function stipple(density, n, seed, loose, feat) {
	const rand = mulberry32(seed);
	let max = 0;
	const pixels = [];
	for (let i = 0; i < density.length; i++)
		if (density[i] > 0) {
			pixels.push(i);
			if (density[i] > max) max = density[i];
		}
	const px = new Float32Array(n);
	const py = new Float32Array(n);
	for (let k = 0; k < n; ) {
		const i = pixels[Math.floor(rand() * pixels.length)];
		if (rand() * max < density[i]) {
			px[k] = (i % SIZE) + rand();
			py[k] = Math.floor(i / SIZE) + rand();
			k++;
		}
	}
	const cell = 8;
	const cells = Math.ceil(SIZE / cell);
	for (let iter = 0; iter < 60; iter++) {
		const buckets = Array.from({ length: cells * cells }, () => []);
		for (let k = 0; k < n; k++) buckets[Math.min(cells - 1, Math.floor(py[k] / cell)) * cells + Math.min(cells - 1, Math.floor(px[k] / cell))].push(k);
		const sx = new Float64Array(n);
		const sy = new Float64Array(n);
		const sw = new Float64Array(n);
		for (const i of pixels) {
			const x = (i % SIZE) + 0.5;
			const y = Math.floor(i / SIZE) + 0.5;
			const cx = Math.floor(x / cell);
			const cy = Math.floor(y / cell);
			let best = -1;
			let bd = Infinity;
			for (let r = 1; r < cells && (best < 0 || (r - 1) * cell < Math.sqrt(bd)); r++) {
				for (let yy = cy - r; yy <= cy + r; yy++)
					for (let xx = cx - r; xx <= cx + r; xx++) {
						if (yy < 0 || xx < 0 || yy >= cells || xx >= cells) continue;
						if (r > 1 && yy > cy - r && yy < cy + r && xx > cx - r && xx < cx + r) continue;
						for (const k of buckets[yy * cells + xx]) {
							const d = (px[k] - x) ** 2 + (py[k] - y) ** 2;
							if (d < bd) {
								bd = d;
								best = k;
							}
						}
					}
			}
			const w = density[i];
			sx[best] += x * w;
			sy[best] += y * w;
			sw[best] += w;
		}
		for (let k = 0; k < n; k++)
			if (sw[k] > 0) {
				px[k] = sx[k] / sw[k];
				py[k] = sy[k] / sw[k];
			}
	}
	// Loosen the hair and shoulders after relaxing: Lloyd spaces dots evenly, which reads as a
	// helmet; a small random wander there gives the grain of hair instead.
	for (let k = 0; k < n; k++) {
		const i = Math.min(SIZE - 1, Math.floor(py[k])) * SIZE + Math.min(SIZE - 1, Math.floor(px[k]));
		const l = loose[i];
		if (l > 0) {
			const a = rand() * Math.PI * 2;
			const d = rand() * l;
			px[k] += Math.cos(a) * d;
			py[k] += Math.sin(a) * d;
		}
	}
	// To unit space, as integers in thousandths to keep the JSON small, plus a 0..9 tone per dot
	// (the local wanted density) so dense areas can also draw slightly larger dots.
	const out = [];
	const peak = Math.sqrt(max);
	for (let k = 0; k < n; k++) {
		const i = Math.min(SIZE - 1, Math.floor(py[k])) * SIZE + Math.min(SIZE - 1, Math.floor(px[k]));
		// Feature dots stay small, so the dense lines there stay lines instead of blots.
		const tone = Math.min(feat[i] > 0.5 ? 5 : 9, Math.round((Math.sqrt(density[i]) / peak) * 9));
		out.push(Math.round(((px[k] - CX) / UNIT) * 1000), Math.round(((py[k] - CY) / UNIT) * 1000), Math.min(9, tone));
	}
	return out;
}

const img = await load();
const d = densities(img);
const result = {
	light: { desktop: stipple(d.light, COUNTS.desktop, 11, img.loose, img.feat), mobile: stipple(d.light, COUNTS.mobile, 12, img.loose, img.feat) },
	dark: { desktop: stipple(d.dark, COUNTS.desktop, 13, img.loose, img.feat), mobile: stipple(d.dark, COUNTS.mobile, 14, img.loose, img.feat) },
};
writeFileSync(join(here, "v3-face.json"), `${JSON.stringify(result)}\n`);
console.log("wrote v3-face.json", COUNTS);
