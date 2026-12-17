/*
 * The stippling shared by the five dot pictures (sample.mjs): a want map in, evenly spaced dots out.
 * Weighted Voronoi stippling (Secord 2002), like the hero's face: seeds by rejection sampling, then
 * Lloyd relaxation toward the density-weighted centre of each dot's cell.
 * sharp comes from Next's own dependencies, so this adds nothing to install.
 */
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(createRequire(import.meta.url).resolve("next/package.json"));
export const sharp = require("sharp");
export const image = (name) => join(here, "../../_images", name);

export function mulberry32(seed) {
	let a = seed;
	return () => {
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

export const clamp01 = (v) => Math.min(1, Math.max(0, v));
export const smooth = (a, b, v) => {
	const t = clamp01((v - a) / (b - a));
	return t * t * (3 - 2 * t);
};

export function blur(src, w, h, r) {
	const tmp = new Float32Array(src.length);
	const out = new Float32Array(src.length);
	for (let y = 0; y < h; y++) {
		let s = 0;
		let c = 0;
		for (let k = 0; k <= r && k < w; k++, c++) s += src[y * w + k];
		for (let x = 0; x < w; x++) {
			tmp[y * w + x] = s / c;
			if (x + r + 1 < w) {
				s += src[y * w + x + r + 1];
				c++;
			}
			if (x - r >= 0) {
				s -= src[y * w + x - r];
				c--;
			}
		}
	}
	for (let x = 0; x < w; x++) {
		let s = 0;
		let c = 0;
		for (let k = 0; k <= r && k < h; k++, c++) s += tmp[k * w + x];
		for (let y = 0; y < h; y++) {
			out[y * w + x] = s / c;
			if (y + r + 1 < h) {
				s += tmp[(y + r + 1) * w + x];
				c++;
			}
			if (y - r >= 0) {
				s -= tmp[(y - r) * w + x];
				c--;
			}
		}
	}
	return out;
}

/** An SVG drawn in the picture's own units, as one greyscale plane 0..1 of w by h pixels. */
export async function plane(svgBody, view, w, h) {
	const [vx, vy, vw, vh] = view;
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vx} ${vy} ${vw} ${vh}"><rect x="${vx}" y="${vy}" width="${vw}" height="${vh}" fill="#000"/>${svgBody}</svg>`;
	const { data, info } = await sharp(Buffer.from(svg)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
	const out = new Float32Array(w * h);
	for (let i = 0; i < out.length; i++) out[i] = data[i * info.channels] / 255;
	return out;
}

/** want: how dense the dots should sit, 0..about 1.5, per pixel. Returns n dots in pixels. */
export function stipple(want, w, h, n, seed, rounds = 50) {
	const rand = mulberry32(seed);
	const density = want.map((v) => v * v); // relaxation settles to about the root of the weight
	let max = 0;
	const pixels = [];
	for (let i = 0; i < density.length; i++)
		if (density[i] > 0.0004) {
			pixels.push(i);
			if (density[i] > max) max = density[i];
		}
	const px = new Float32Array(n);
	const py = new Float32Array(n);
	for (let k = 0; k < n; ) {
		const i = pixels[Math.floor(rand() * pixels.length)];
		if (rand() * max < density[i]) {
			px[k] = (i % w) + rand();
			py[k] = Math.floor(i / w) + rand();
			k++;
		}
	}
	const cell = Math.max(4, Math.sqrt((pixels.length / n) * 1.2));
	const cw = Math.ceil(w / cell);
	const ch = Math.ceil(h / cell);
	for (let round = 0; round < rounds; round++) {
		const head = new Int32Array(cw * ch).fill(-1);
		const next = new Int32Array(n);
		for (let k = 0; k < n; k++) {
			const b = Math.min(ch - 1, Math.floor(py[k] / cell)) * cw + Math.min(cw - 1, Math.floor(px[k] / cell));
			next[k] = head[b];
			head[b] = k;
		}
		const sx = new Float64Array(n);
		const sy = new Float64Array(n);
		const sw = new Float64Array(n);
		for (const i of pixels) {
			const x = (i % w) + 0.5;
			const y = Math.floor(i / w) + 0.5;
			const cx = Math.floor(x / cell);
			const cy = Math.floor(y / cell);
			let best = -1;
			let bd = Infinity;
			for (let r = 0; r < 60 && (best < 0 || (r - 1) * cell < Math.sqrt(bd)); r++)
				for (let yy = Math.max(0, cy - r); yy <= Math.min(ch - 1, cy + r); yy++) {
					const edge = yy === cy - r || yy === cy + r;
					for (let xx = cx - r; xx <= cx + r; xx += edge ? 1 : Math.max(1, 2 * r)) {
						if (xx < 0 || xx >= cw) continue;
						for (let k = head[yy * cw + xx]; k >= 0; k = next[k]) {
							const d = (px[k] - x) ** 2 + (py[k] - y) ** 2;
							if (d < bd) {
								bd = d;
								best = k;
							}
						}
					}
				}
			if (best < 0) continue;
			sx[best] += x * density[i];
			sy[best] += y * density[i];
			sw[best] += density[i];
		}
		for (let k = 0; k < n; k++)
			if (sw[k] > 0) {
				px[k] = sx[k] / sw[k];
				py[k] = sy[k] / sw[k];
			}
	}
	return Array.from({ length: n }, (_, k) => ({ x: px[k], y: py[k] }));
}

/**
 * Four bytes a dot, in base64: 12 bits of x, 12 of y across the picture's box, then a byte with
 * the tone (0..15, the dot's size), bit 4 for a warm dot and bits 5 and 6 for its group.
 * dots: { x, y } in 0..1 of the box, tone 0..1, warm, group.
 */
export function save(name, box, dots, meta = {}) {
	const bytes = Buffer.alloc(dots.length * 4);
	dots.forEach((dot, i) => {
		const x = Math.round(clamp01(dot.x) * 4095);
		const y = Math.round(clamp01(dot.y) * 4095);
		bytes[i * 4] = x >> 4;
		bytes[i * 4 + 1] = ((x & 15) << 4) | (y >> 8);
		bytes[i * 4 + 2] = y & 255;
		bytes[i * 4 + 3] = Math.round(clamp01(dot.tone) * 15) | (dot.warm ? 16 : 0) | ((dot.group ?? 0) << 5);
	});
	const json = JSON.stringify({ box, count: dots.length, ...meta, dots: bytes.toString("base64") });
	writeFileSync(join(here, `${name}.json`), `${json}\n`);
	console.log(name, dots.length, "dots", (json.length / 1024).toFixed(1), "KB", "warm", dots.filter((d) => d.warm).length);
}
