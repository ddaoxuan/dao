/*
 * places-visited: the globe in the screenshot, turned to Europe, with its pins.
 *   node app/prototypes/showcase/_built/v1/sample-globe.mjs
 * Land takes the dots, brighter where the ground is; the sea keeps a thin, even grain. Pins are group 1.
 */
import { blur, clamp01, image, mulberry32, save, sharp, smooth, stipple } from "./stipple.mjs";

const C = [1080, 674];
const R = 412;
const BOX = [C[0] - R - 8, C[1] - R - 8, 2 * R + 16, 2 * R + 16];
const K = 1.4;
const W = Math.round(BOX[2] * K);
const H = Math.round(BOX[3] * K);
const COUNT = 10200;
const rand = mulberry32(41);

const PINS = [[915, 343], [1014, 339], [1006, 349], [1053, 439], [1087, 439], [762, 503]];
// The names and the pins themselves, painted out with the ground beside them.
const labels = [[846, 310, 250, 22], [846, 330, 84, 26], [990, 326, 42, 36], [1016, 410, 106, 18], [1036, 422, 70, 34], [714, 480, 64, 38]];

const { data } = await sharp(image("places.jpg")).extract({ left: BOX[0], top: BOX[1], width: BOX[2], height: BOX[3] }).resize(W, H, { fit: "fill" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const land = new Float32Array(W * H);
const lum = new Float32Array(W * H);
for (let i = 0; i < W * H; i++) {
	const [r, g, b] = [data[i * 3], data[i * 3 + 1], data[i * 3 + 2]];
	lum[i] = (0.3 * r + 0.59 * g + 0.11 * b) / 255;
	land[i] = r + g > b * 1.45 + 6 || (r > 90 && g > 90) ? 1 : 0;
}
const solid = blur(land, W, H, 2).map((v) => (v > 0.5 ? 1 : 0));
// The haze along the rim reads as ground to a colour test; none of it is.
for (let y = 0; y < H; y++)
	for (let x = 0; x < W; x++) {
		const [ux, uy] = [BOX[0] + x / K - C[0], BOX[1] + y / K - C[1]];
		if ((ux < -330 && uy > 60) || (uy > 372 && Math.hypot(ux, uy) > 372) || (ux < -394 && uy > -150)) solid[y * W + x] = 0;
	}
const near = blur(solid, W, H, 5);
const tone = blur(lum, W, H, 2);

const labelled = (x, y) => labels.some(([lx, ly, lw, lh]) => x > lx && x < lx + lw && y > ly && y < ly + lh);
const want = new Float32Array(W * H);
for (let y = 0; y < H; y++)
	for (let x = 0; x < W; x++) {
		const i = y * W + x;
		const ux = BOX[0] + x / K;
		const uy = BOX[1] + y / K;
		const d = Math.hypot(ux - C[0], uy - C[1]) / R;
		if (d > 1) continue;
		const limb = smooth(0.968, 0.995, d);
		const coast = solid[i] * smooth(0.9, 0.6, near[i]);
		const ground = labelled(ux, uy) ? 0.62 : 0.46 + 0.46 * smooth(0.12, 0.62, tone[i]);
		// Lit from the upper left, so it reads as a ball.
		const light = 0.62 + 0.38 * smooth(1.1, -0.5, ((ux - C[0]) / R) * 0.6 + ((uy - C[1]) / R) * 0.6);
		want[i] = Math.max(solid[i] ? (ground + coast * 0.5) * light : 0.1 * light, limb * 0.5);
	}
// The pins sit in small clearings.
const pin = (x, y, r) => PINS.some(([px, py]) => Math.hypot(x - px, y - py) < r);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (pin(BOX[0] + x / K, BOX[1] + y / K, 15)) want[y * W + x] = 0;

const dots = stipple(want, W, H, COUNT, 17).map(({ x, y }) => {
	const i = Math.min(H - 1, Math.floor(y)) * W + Math.min(W - 1, Math.floor(x));
	return { x: x / W, y: y / H, tone: clamp01(want[i]), warm: rand() < 0.015 };
});
for (const [px, py] of PINS)
	for (let k = 0; k < 24; k++) {
		const r = 11 * Math.sqrt((k + 0.5) / 24);
		const a = k * Math.PI * (3 - Math.sqrt(5));
		dots.push({ x: (px + Math.cos(a) * r - BOX[0]) / BOX[2], y: (py + Math.sin(a) * r - BOX[1]) / BOX[3], tone: 1, warm: true, group: 1 });
	}
save("globe", BOX, dots, { radius: [0.8, 1.9] });
