/*
 * Smaki Azji: noodles lifted out of the wok, after the home page's background video.
 *   node app/prototypes/showcase/_built/v1/sample-wok.mjs
 * The page's own text sits over the noodles in the screenshot, so this one is drawn, not sampled:
 * the wok's rim, the strands and the heap trace the photo, in its coordinates (2160 by 1350).
 * The chopsticks are the pair from the restaurant's logo.
 */
import { blur, clamp01, mulberry32, plane, save, smooth, stipple } from "./stipple.mjs";

const BOX = [-40, -110, 2240, 1450];
const K = 0.7;
const W = Math.round(BOX[2] * K);
const H = Math.round(BOX[3] * K);
const COUNT = 10900;
const rand = mulberry32(23);

/** A noodle: a dark gap round it, its body, and a shine along one side. */
const noodle = (d, width, body, shine = 1) =>
	`<path d="${d}" stroke="#000" stroke-width="${width + 17}"/><path d="${d}" stroke="${grey(body)}" stroke-width="${width}"/><path d="${d}" stroke="${grey(shine)}" stroke-width="${width * 0.3}"/>`;
const grey = (v) => {
	const c = Math.round(clamp01(v) * 255);
	return `rgb(${c},${c},${c})`;
};

// The hanging strands, from where the chopsticks pinch them down into the heap: [top x, sway, foot x].
// They bunch at the top and loosen on the way down, and the front ones cross the back ones.
const strands = [
	[1010, -70, 850], [1058, -10, 1010], [1112, 34, 1066], [1168, -26, 1180], [1222, 30, 1150], [1286, 40, 1330],
	[1034, 46, 940], [1086, -44, 1120], [1140, 24, 1236], [1196, 46, 1262], [1256, -30, 1216], [1310, 26, 1400],
].map(([top, sway, foot], i) => {
	const wave = 24 + 16 * (i % 3);
	const d = `M${top} 150 C${top - 10 + sway * 0.4} 270 ${top + sway - wave} 360 ${top + sway} 470 C${top + sway + wave} 590 ${foot + wave * 1.4} 690 ${foot} ${880 + 14 * (i % 4)}`;
	return noodle(d, 25, i < 6 ? 0.42 + 0.1 * (i % 2) : 0.56 + 0.1 * (i % 2), i < 6 ? 0.74 : 0.92);
});

// The heap: long loose curves laid over each other, back rows first, inside a low dome.
const heap = [];
for (let row = 0; row < 7; row++) {
	const t = row / 6;
	const n = 8 + row;
	for (let k = 0; k < n; k++) {
		const half = 350 + 260 * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.5);
		const x = 1130 + half * (((k + 0.5) / n) * 2 - 1) + (rand() - 0.5) * 60;
		const lift = 1 - ((x - 1130) / (half + 90)) ** 2;
		const y = 1096 - (1 - t) * 215 * Math.max(0, lift) + (rand() - 0.5) * 30;
		const len = 150 + rand() * 130;
		const lean = (rand() - 0.42) * 0.9;
		const dx = Math.cos(lean) * len * 0.5;
		const dy = -Math.sin(lean) * len * 0.5;
		const bow = 26 + rand() * 54;
		heap.push(noodle(`M${x - dx} ${y - dy} C${x - dx * 0.4} ${y - dy * 0.4 - bow} ${x + dx * 0.4} ${y + dy * 0.4 - bow} ${x + dx} ${y + dy}`, 25, 0.3 + 0.38 * rand(), 0.88));
	}
}

// Rim of the wok: the far edge passes behind the noodles, the near edge in front of the heap.
const FAR = "M-60 800 C60 690 420 590 1080 584 C1700 586 2040 660 2220 760";
const NEAR = "M-60 900 C120 1060 560 1150 1080 1162 C1600 1156 2000 1080 2220 976";
const inside = `${FAR} L2220 976 C2000 1080 1600 1156 1080 1162 C560 1150 120 1060 -60 900 Z`;
const bowl = `${NEAR} L2220 1060 C1900 1270 1500 1400 1080 1400 C660 1400 240 1270 -60 1040 Z`;

const stroke = (body) => `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</g>`;
const chopsticks = `
	<g stroke-linecap="round"><path d="M870 205 L2230 72" stroke="#000" stroke-width="56"/><path d="M860 208 L2230 70" stroke="#b4b4b4" stroke-width="20"/><path d="M860 202 L2230 64" stroke="#fff" stroke-width="5"/>
	<path d="M868 160 L2230 -62" stroke="#000" stroke-width="40"/><path d="M862 162 L2230 -66" stroke="#b4b4b4" stroke-width="20"/><path d="M862 156 L2230 -72" stroke="#fff" stroke-width="5"/></g>`;

// Spring onion and pepper on the right of the heap.
const greens = stroke(
	[
		["M1500 1080 L1600 985", 34], ["M1580 1120 L1730 1060", 34], ["M1690 990 L1800 935", 36], ["M1760 1050 L1880 985", 30], ["M1440 830 L1480 940", 22], ["M560 1070 L500 1010", 30],
	].map(([d, w]) => `<path d="${d}" stroke="#000" stroke-width="${w + 18}"/><path d="${d}" stroke="#8c8c8c" stroke-width="${w}"/><path d="${d}" stroke="#fff" stroke-width="${w * 0.25}"/>`).join(""),
);
const peppers = [["M1620 1000 C1650 940 1690 960 1680 900", 30], ["M1730 960 L1870 900", 28], ["M1490 1110 C1440 1050 1390 1080 1400 1040", 28], ["M1620 1130 L1720 1120", 26], ["M470 1070 L540 1100", 26]];
const pepperBody = stroke(peppers.map(([d, w]) => `<path d="${d}" stroke="#000" stroke-width="${w + 18}"/><path d="${d}" stroke="#b0b0b0" stroke-width="${w}"/>`).join(""));
const flames = [
	"M-40 1290 C40 1200 -30 1120 -20 1010 C60 1090 130 1130 190 1250 C220 1180 190 1150 200 1120 C290 1180 350 1260 380 1330 L380 1400 L-40 1400 Z",
	"M2200 1290 C2140 1210 2190 1140 2180 1060 C2110 1120 2040 1150 1990 1260 C1960 1200 1980 1180 1970 1150 C1890 1200 1830 1270 1800 1330 L1800 1400 L2200 1400 Z",
];

const [insideArea, bowlArea, rims, food, sticks, veg, hot, fire, foodArea] = await Promise.all([
	plane(`<path d="${inside}" fill="#fff"/>`, BOX, W, H),
	plane(`<path d="${bowl}" fill="#fff"/>`, BOX, W, H),
	plane(stroke(`<path d="${FAR}" stroke="#fff" stroke-width="9"/><path d="${NEAR}" stroke="#fff" stroke-width="17"/>`), BOX, W, H),
	plane(stroke(strands.join("") + heap.join("")), BOX, W, H),
	plane(chopsticks, BOX, W, H),
	plane(greens + pepperBody, BOX, W, H),
	plane(stroke(peppers.map(([d, w]) => `<path d="${d}" stroke="#fff" stroke-width="${w}"/>`).join("")), BOX, W, H),
	plane(flames.map((d) => `<path d="${d}" fill="#fff"/>`).join(""), BOX, W, H),
	plane(stroke([...strands, ...heap].join("").replace(/stroke="[^"]*"/g, 'stroke="#fff"')), BOX, W, H),
]);
const vegArea = await plane((greens + pepperBody).replace(/stroke="#[0-9a-f]+"/g, 'stroke="#fff"'), BOX, W, H);
const stickArea = await plane(chopsticks.replace(/stroke="#[0-9a-f]+"/g, 'stroke="#fff"'), BOX, W, H);
const fireSoft = blur(fire, W, H, 14);

const want = new Float32Array(W * H);
for (let y = 0; y < H; y++)
	for (let x = 0; x < W; x++) {
		const i = y * W + x;
		const ux = BOX[0] + x / K;
		const uy = BOX[1] + y / K;
		let v = 0;
		if (insideArea[i] > 0.5) {
			// The steel: a broad sheen down the left wall, as in the photo, and a fainter one on the right.
			const left = Math.exp(-(((ux - 250 - (uy - 800) * 0.9) / 170) ** 2));
			const right = Math.exp(-(((ux - 1980 + (uy - 800) * 0.6) / 130) ** 2));
			v = 0.07 + 0.36 * left + 0.2 * right;
		}
		if (bowlArea[i] > 0.5) v = 0.1 * smooth(1330, 1120, uy) + 0.02;
		if (fire[i] > 0.2) v = Math.max(v, 0.3 + 0.42 * (1 - smooth(0.3, 0.95, fireSoft[i])) + 0.12 * smooth(1120, 1300, uy));
		// The wok and the fire fade into the dark rather than stopping at a line.
		if (uy > 1180) v *= 1 - 0.94 * smooth(1180, 1335, uy);
		v = Math.max(v, rims[i] * (uy > 900 || ux < 200 || ux > 2000 ? 0.84 : 0.6));
		if (foodArea[i] > 0.5) v = food[i];
		if (vegArea[i] > 0.5) v = veg[i];
		if (stickArea[i] > 0.5) v = sticks[i];
		want[i] = v;
	}

const dots = stipple(want, W, H, COUNT, 9).map(({ x, y }) => {
	const i = Math.min(H - 1, Math.floor(y)) * W + Math.min(W - 1, Math.floor(x));
	const warm = fire[i] > 0.4 && foodArea[i] < 0.5 && insideArea[i] < 0.5 ? rand() < 0.85 : hot[i] > 0.4 ? rand() < 0.9 : rand() < 0.025;
	const flame = fire[i] > 0.4 && foodArea[i] < 0.5 && insideArea[i] < 0.5 && rims[i] < 0.5;
	return { x: x / W, y: y / H, tone: clamp01(want[i]), warm, group: flame ? 2 : 0 };
});
save("wok", BOX, dots, { radius: [1.7, 3.7] });
