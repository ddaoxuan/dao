/*
 * ListedAI: the robot from its logo, with one dot for each listing the site showed (5,618).
 * The eyes are the 158 warm ones, one for each category; they are group 1, so they can look around.
 *   node app/prototypes/showcase/_built/v1/sample-robot.mjs
 */
import { blur, clamp01, plane, save, smooth, stipple } from "./stipple.mjs";

const LISTINGS = 5618;
const CATEGORIES = 158;
const BOX = [12, 10, 104, 104]; // on the logo's 128 by 128 grid
const K = 9;
const W = BOX[2] * K;
const H = BOX[3] * K;

const EYES = [[43.5, 79], [82.5, 79]];
const EYE = 6.2;
const HEAD = `<rect x="22.5" y="53.5" width="83" height="51" rx="13"`;

const [line, plate, neck, knob] = await Promise.all([
	plane(`${HEAD} fill="none" stroke="#fff" stroke-width="9.5"/>`, BOX, W, H),
	plane(`${HEAD} fill="#fff"/>`, BOX, W, H),
	plane(`<path d="M63 41 V49" stroke="#fff" stroke-width="8"/>`, BOX, W, H),
	plane(`<circle cx="63" cy="28.5" r="10" fill="none" stroke="#fff" stroke-width="8"/>`, BOX, W, H),
]);
const tube = line.map((v, i) => Math.max(v, neck[i], knob[i]));
const deep = blur(tube, W, H, 16);

const want = new Float32Array(W * H);
for (let y = 0; y < H; y++)
	for (let x = 0; x < W; x++) {
		const i = y * W + x;
		const ux = BOX[0] + x / K;
		const uy = BOX[1] + y / K;
		if (tube[i] > 0.5) {
			// A round tube lit from the upper left: the slope of the blurred outline stands in for its surface.
			const gx = (deep[i + 8] ?? 0) - (deep[i - 8] ?? 0);
			const gy = (deep[i + 8 * W] ?? 0) - (deep[i - 8 * W] ?? 0);
			const light = clamp01(0.5 + (gx + gy) * 1.15);
			want[i] = 0.34 + 0.62 * light ** 1.3;
		} else if (plate[i] > 0.5) {
			const eye = Math.min(...EYES.map(([ex, ey]) => Math.hypot(ux - ex, uy - ey)));
			// The face: glass, a soft glow round each eye and a sheen across the top corner.
			const sheen = Math.exp(-(((ux + uy * 1.2 - 134) / 5) ** 2)) * 0.16;
			want[i] = eye < EYE + 2.6 ? 0 : 0.1 + sheen + 0.16 * Math.exp(-(((eye - EYE) / 7) ** 2)) + 0.05 * smooth(60, 104, uy);
		}
	}

const dots = stipple(want, W, H, LISTINGS - CATEGORIES, 3).map(({ x, y }) => {
	const i = Math.min(H - 1, Math.floor(y)) * W + Math.min(W - 1, Math.floor(x));
	return { x: x / W, y: y / H, tone: clamp01(want[i]), warm: false };
});
// The eyes: even discs, half the categories in each.
for (const [ex, ey] of EYES)
	for (let k = 0; k < CATEGORIES / 2; k++) {
		const r = EYE * Math.sqrt((k + 0.5) / (CATEGORIES / 2));
		const a = k * Math.PI * (3 - Math.sqrt(5));
		dots.push({ x: (ex + Math.cos(a) * r - BOX[0]) / BOX[2], y: (ey + Math.sin(a) * r - BOX[1]) / BOX[3], tone: 1, warm: true, group: 1 });
	}
save("robot", BOX, dots, { radius: [0.14, 0.33], shot: [775, 164, 1150, 1150] });
