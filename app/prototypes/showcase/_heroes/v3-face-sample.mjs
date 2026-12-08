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

export const COUNTS = { desktop: 2000, mobile: 1300 };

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

async function load() {
	const { data } = await sharp(join(here, "../_images/portrait.jpg")).resize(SIZE, SIZE).greyscale().raw().toBuffer({ resolveWithObject: true });
	const lum = new Float32Array(SIZE * SIZE);
	for (let i = 0; i < lum.length; i++) lum[i] = (data[i] / 255) ** 2.2; // to linear light
	const hard = new Float32Array(SIZE * SIZE);
	for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) hard[y * SIZE + x] = inPoly(x + 0.5, y + 0.5, SILHOUETTE) ? 1 : 0;
	return { lum, mask: blur(hard, 2) };
}

function densities({ lum, mask }) {
	const soft = blur(lum, 1);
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
			outline[i] = Math.hypot(mask[i + 1] - mask[i - 1], mask[i + SIZE] - mask[i - SIZE]);
		}
	const edgeHi = percentile(edge.filter((_, i) => mask[i] > 0.5), 0.97);
	const outHi = percentile(outline.filter((v) => v > 0), 0.9);
	const make = (tone) => {
		const d = new Float32Array(SIZE * SIZE);
		for (let y = 0; y < SIZE; y++)
			for (let x = 0; x < SIZE; x++) {
				const i = y * SIZE + x;
				const m = mask[i];
				if (m <= 0.01) continue;
				const v = norm[i];
				const e = Math.min(1, edge[i] / edgeHi) * smooth(300, 250, y); // face features only, not sweater folds
				const o = Math.min(1, outline[i] / outHi) * smooth(420, 404, y); // no rule along the crop
				// The shoulders thin out toward the bottom so the face carries the weight.
				const fade = 1 - (tone === "light" ? 0.65 : 0.8) * smooth(290, 422, y);
				// The dot density we want: light dots follow the light (skin), dark dots the dark (hair,
				// shadow). Dark dots draw the masses lighter and the features harder, more like a pen
				// drawing, or the big dark hair and sweater swallow the face.
				const want =
					tone === "light"
						? Math.min(1.2, (0.1 + 0.9 * v ** 0.9 + e * 0.45) * fade * m + o * 0.5)
						: Math.min(1.2, (0.04 + 0.6 * Math.max(0, 1 - v ** 0.6 * 1.2) ** 1.3 + e * 0.75) * fade * m + o * 0.5);
				// Lloyd relaxation settles to a dot density of about sqrt(weight), so square it.
				d[i] = want * want;
			}
		return d;
	};
	return { light: make("light"), dark: make("dark") };
}

function stipple(density, n, seed) {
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
	// To unit space, as integers in thousandths to keep the JSON small, plus a 0..9 tone per dot
	// (the local wanted density) so dense areas can also draw slightly larger dots.
	const out = [];
	const peak = Math.sqrt(max);
	for (let k = 0; k < n; k++) {
		const i = Math.min(SIZE - 1, Math.floor(py[k])) * SIZE + Math.min(SIZE - 1, Math.floor(px[k]));
		const tone = Math.round((Math.sqrt(density[i]) / peak) * 9);
		out.push(Math.round(((px[k] - CX) / UNIT) * 1000), Math.round(((py[k] - CY) / UNIT) * 1000), Math.min(9, tone));
	}
	return out;
}

const img = await load();
const d = densities(img);
const result = {
	light: { desktop: stipple(d.light, COUNTS.desktop, 11), mobile: stipple(d.light, COUNTS.mobile, 12) },
	dark: { desktop: stipple(d.dark, COUNTS.desktop, 13), mobile: stipple(d.dark, COUNTS.mobile, 14) },
};
writeFileSync(join(here, "v3-face.json"), `${JSON.stringify(result)}\n`);
console.log("wrote v3-face.json", COUNTS);
