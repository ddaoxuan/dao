import { mulberry32 } from "../_lib/dots";

const TAU = Math.PI * 2;
/** How deep the rim's ellipse is, seen from slightly above. */
const RIM = 0.27;
export const DEPTH = 0.6;

type Strand = {
	hold: number;
	foot: number;
	footY: number;
	wave: number;
	phase: number;
	x: number;
	y: number;
	vx: number;
	vy: number;
	stiff: number;
};

/** Where the chopsticks rest, in wok units. */
export const REST = { x: 0.08, y: -1.12 };

/**
 * The wok's parts in wok units (the rim 1 to each side of the origin, y down), from a fixed seed: the stippled shell,
 * the rim, keel and handle, the pile left in the wok, the noodle strands and the steam. Shared by the canvas and the
 * Smaki Azji link preview.
 */
export function wokParts() {
	const rand = mulberry32(9);

	// Wok units: the rim is 1 to each side of the origin, y points down.
	const shell: number[] = [];
	for (let i = 0; shell.length < 1150 * 3 && i < 40000; i++) {
		const a = rand() * Math.PI;
		const v = rand();
		const ring = Math.sqrt(1 - v * v);
		const x = Math.cos(a) * ring;
		const y = Math.sin(a) * ring * RIM + v * DEPTH;
		// Lit from the upper left, with a thin rim of light low on the right.
		const light = 0.12 + 0.8 * Math.max(0, -x * 0.75 + 0.15 - v * 0.35) + 0.5 * Math.max(0, x - 0.62) * v;
		if (rand() < light * (0.35 + 0.65 * ring)) shell.push(x, y, 0.55 + light * 0.7);
	}
	const rim: number[] = [];
	for (let i = 0; i < 190; i++) {
		const a = (TAU * i) / 190;
		rim.push(Math.cos(a), Math.sin(a) * RIM);
		if (i % 2) rim.push(Math.cos(a) * 0.95, Math.sin(a) * RIM * 0.94 + 0.012);
	}
	const keel: number[] = [];
	for (let i = 1; i < 110; i++) {
		const a = (Math.PI * i) / 110;
		keel.push(Math.cos(a), Math.sin(a) * (DEPTH + 0.015) + 0.01);
	}
	const handle: number[] = [];
	for (let i = 0; i < 46; i++) {
		const t = i / 45;
		for (const side of [-1, 1]) handle.push(-0.97 - t * 0.62, -0.05 - t * 0.34 + side * (0.025 + t * 0.018));
		if (i % 3 === 0 && t > 0.25) handle.push(-0.97 - t * 0.62, -0.05 - t * 0.34);
	}
	// The pile left in the wok: loose loops, kept inside the rim.
	const pile: number[][] = [];
	for (let s = 0; s < 34; s++) {
		const cx = (rand() - 0.5) * 1.15;
		const lift = 0.2 * (1 - (cx / 0.75) ** 2);
		const cy = (rand() - 0.35) * 0.2 - lift * rand();
		const w = 0.14 + rand() * 0.2;
		const h = 0.035 + rand() * 0.05;
		const from = rand() * TAU;
		const path: number[] = [];
		for (let i = 0; i < 24; i++) {
			const a = from + (i / 24) * (2.4 + rand() * 0.02);
			const x = cx + Math.cos(a) * w;
			const y = cy + Math.sin(a * 1.15) * h;
			if ((x / 0.88) ** 2 + (Math.max(0, y) / (RIM * 0.82)) ** 2 < 1) path.push(x, y);
		}
		pile.push(path);
	}
	const strands: Strand[] = Array.from({ length: 13 }, (_, i) => {
		const u = i / 12 - 0.5;
		return {
			hold: u * 0.3,
			foot: u * 0.95 + (rand() - 0.5) * 0.12,
			footY: -0.02 + (rand() - 0.5) * 0.12,
			wave: 0.012 + rand() * 0.02,
			phase: rand() * TAU,
			x: 0,
			y: 0,
			vx: 0,
			vy: 0,
			stiff: 26 + rand() * 26,
		};
	});
	const steam = Array.from({ length: 130 }, () => ({
		x: (rand() - 0.5) * 1.5,
		t: rand(),
		speed: 0.07 + rand() * 0.07,
		phase: rand() * TAU,
		r: 0.6 + rand() * 0.7,
	}));
	return { shell, rim, keel, handle, pile, strands, steam };
}
