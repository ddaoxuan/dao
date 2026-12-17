/*
 * land-visualizer: the plot in the screenshot, 100 by 60 metres, with its five elements where they
 * stand there. The app draws them as plain boxes; here each one is drawn as what it is, seen from above.
 *   node app/prototypes/showcase/_built/v1/sample-plot.mjs
 */
import { clamp01, mulberry32, plane, save, stipple } from "./stipple.mjs";

const M = 7.5; // screenshot pixels to a metre
const BOX = [977 - 2 * M, 647 - 2 * M, 104 * M, 64 * M];
const K = 1.5;
const W = Math.round(BOX[2] * K);
const H = Math.round(BOX[3] * K);
const COUNT = 3300;
const rand = mulberry32(31);
// Metres from the plot's top left corner to screenshot pixels.
const at = (x, y) => [977 + x * M, 647 + y * M];
const rect = (x, y, w, h, attrs) => `<rect x="${at(x, y)[0]}" y="${at(x, y)[1]}" width="${w * M}" height="${h * M}" ${attrs}/>`;
const stroke = (x1, y1, x2, y2, width, c = "#fff") => `<path d="M${at(x1, y1).join(" ")} L${at(x2, y2).join(" ")}" stroke="${c}" stroke-width="${width}" stroke-linecap="round" fill="none"/>`;
const poly = (points, fill) => `<path d="M${points.map(([x, y]) => at(x, y).join(" ")).join(" L")} Z" fill="${fill}"/>`;

const HOUSE = [8, 6, 22, 14];
const TERRACE = [8, 22, 14, 8];
const PATCH = [60, 8, 30, 12];
const ORCHARD = [62, 34, 26, 20];
const GREENHOUSE = [40, 44, 10, 8];

// The house: a hipped roof, each slope in its own light, its ridge and hips left dark.
const [hx, hy, hw, hh] = HOUSE;
const ridge = hh / 2;
const house = [
	poly([[hx, hy], [hx + hw, hy], [hx + hw - ridge, hy + ridge], [hx + ridge, hy + ridge]], "#a8a8a8"),
	poly([[hx, hy], [hx + ridge, hy + ridge], [hx, hy + hh]], "#868686"),
	poly([[hx, hy + hh], [hx + ridge, hy + ridge], [hx + hw - ridge, hy + ridge], [hx + hw, hy + hh]], "#777"),
	poly([[hx + hw, hy], [hx + hw, hy + hh], [hx + hw - ridge, hy + ridge]], "#5a5a5a"),
	...[[hx, hy, hx + ridge, hy + ridge], [hx, hy + hh, hx + ridge, hy + ridge], [hx + hw, hy, hx + hw - ridge, hy + ridge], [hx + hw, hy + hh, hx + hw - ridge, hy + ridge], [hx + ridge, hy + ridge, hx + hw - ridge, hy + ridge]].map((l) => stroke(...l, 4.5, "#000")),
	rect(hx + 13, hy + 2.2, 2.4, 2.4, `fill="#fff" stroke="#000" stroke-width="5"`),
].join("");

// The orchard: round crowns, lit from the upper left, in loose rows.
let orchard = "";
const crowns = [];
for (let r = 0; r < 3; r++)
	for (let k = 0; k < 4; k++) {
		const [cx, cy] = at(ORCHARD[0] + 3.4 + k * 6.4 + (rand() - 0.5) * 1.1, ORCHARD[1] + 3.4 + r * 6.6 + (rand() - 0.5) * 1.1);
		crowns.push([cx, cy, (2.3 + rand() * 0.75) * M]);
	}
const gradient = `<defs><radialGradient id="c" cx="0.34" cy="0.3" r="0.8"><stop offset="0" stop-color="#fff"/><stop offset="0.45" stop-color="#9a9a9a"/><stop offset="1" stop-color="#333"/></radialGradient></defs>`;
for (const [cx, cy, r] of crowns) {
	const lobes = Array.from({ length: 40 }, (_, i) => {
		const a = (i / 40) * Math.PI * 2;
		const q = r * (1 + 0.07 * Math.sin(a * 7 + cx));
		return `${cx + Math.cos(a) * q} ${cy + Math.sin(a) * q}`;
	}).join(" L");
	orchard += `<path d="M${lobes} Z" fill="url(#c)" stroke="#8a8a8a" stroke-width="1.8"/>`;
}

const want = await plane(gradient + house + orchard, BOX, W, H);
const inked = await plane([HOUSE, TERRACE, PATCH, ORCHARD, GREENHOUSE].map(([x, y, w, h]) => rect(x - 0.7, y - 0.7, w + 1.4, h + 1.4, `fill="#fff"`)).join(""), BOX, W, H);

const dots = stipple(want, W, H, COUNT, 13).map(({ x, y }) => {
	const i = Math.min(H - 1, Math.floor(y)) * W + Math.min(W - 1, Math.floor(x));
	const mx = (BOX[0] + x / K - 977) / M;
	const my = (BOX[1] + y / K - 647) / M;
	const inHouse = mx > hx - 0.3 && mx < hx + hw + 0.3 && my > hy - 0.3 && my < hy + hh + 0.3;
	return { x: x / W, y: y / H, tone: clamp01(want[i] * 1.1), warm: rand() < (inHouse ? 0.92 : 0.02) };
});
// The lawn: a dot every two metres, the plan's own scale.
for (let my = 2; my < 60; my += 2)
	for (let mx = 2; mx < 100; mx += 2) {
		const [x, y] = at(mx, my);
		const i = Math.floor((y - BOX[1]) * K) * W + Math.floor((x - BOX[0]) * K);
		if (inked[i] < 0.5) dots.push({ x: (x - BOX[0]) / BOX[2], y: (y - BOX[1]) / BOX[3], tone: 0, warm: false });
	}
const put = (mx, my, tone, warm = false) => {
	const [x, y] = at(mx, my);
	dots.push({ x: (x - BOX[0]) / BOX[2], y: (y - BOX[1]) / BOX[3], tone, warm });
};
/** Ruled lines: dots at an even step, ends included. */
const rule = (x1, y1, x2, y2, step, tone) => {
	const n = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / step));
	for (let k = 0; k < n; k++) put(x1 + ((x2 - x1) * k) / n, y1 + ((y2 - y1) * k) / n, tone);
};
const frame = (x, y, w, h, step, tone) => {
	rule(x, y, x + w, y, step, tone);
	rule(x + w, y, x + w, y + h, step, tone);
	rule(x + w, y + h, x, y + h, step, tone);
	rule(x, y + h, x, y, step, tone);
};
// The boundary.
frame(0, 0, 100, 60, 0.5, 0.75);
// The terrace: boards.
for (let k = 0; k <= 8; k++) rule(TERRACE[0], TERRACE[1] + k, TERRACE[0] + TERRACE[2], TERRACE[1] + k, 0.56, k % 4 ? 0.3 : 0.7);
// The vegetable patch: beds with a rosette for each plant.
frame(...PATCH, 0.75, 0.3);
for (let r = 0; r < 4; r++)
	for (let k = 0; k < 12; k++) {
		const [cx, cy] = [PATCH[0] + 2 + k * 2.364, PATCH[1] + 1.9 + r * 2.74];
		put(cx, cy, 1);
		const petals = r % 2 ? 5 : 7;
		for (let q = 0; q < petals; q++) put(cx + Math.cos((q / petals) * Math.PI * 2 + k) * (r % 2 ? 0.55 : 0.8), cy + Math.sin((q / petals) * Math.PI * 2 + k) * (r % 2 ? 0.55 : 0.8), 0.7);
	}
// The greenhouse: panes in a frame.
frame(...GREENHOUSE, 0.4, 0.95);
for (let k = 1; k < 5; k++) rule(GREENHOUSE[0] + k * 2, GREENHOUSE[1], GREENHOUSE[0] + k * 2, GREENHOUSE[1] + GREENHOUSE[3], 0.5, 0.3);
rule(GREENHOUSE[0], GREENHOUSE[1] + 4, GREENHOUSE[0] + 10, GREENHOUSE[1] + 4, 0.4, 0.8);
save("plot", BOX, dots, { radius: [0.95, 1.9] });
