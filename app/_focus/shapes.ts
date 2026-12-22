/*
 * The focus sections' shapes, drawn from plain geometry with the same number of dots as each other,
 * so the follower can morph dot i of one into dot i of the next.
 */
import { type Shape, type V, alongPath, arc, fill, finish, roundRect } from "../_lib/dots";

/**
 * A shopping bag, drawn the way an icon would be: a body a little wider at the base, a strong
 * rim, a lightly tinted fill, and one rounded handle standing clear above the opening.
 */
export function bagShape(n: number, rand: () => number): Shape {
	const tl: V = [-0.62, -0.22];
	const tr: V = [0.62, -0.22];
	const br: V = [0.72, 0.9];
	const bl: V = [-0.72, 0.9];
	const pts: V[] = [];
	alongPath([tl, tr, br, bl, tl], Math.round(n * 0.4), rand, 0.02, pts);
	// The handle: a tall rounded loop, two strands thick so it holds at small sizes.
	const handle = (r: number): V[] => [
		[-0.3, -0.22],
		...arc(0, -0.5, 0.3, Math.PI, Math.PI * 2, 20).map(([x, y]) => [x * (r / 0.3), y] as V),
		[0.3, -0.22],
	];
	alongPath(handle(0.3), Math.round(n * 0.14), rand, 0.02, pts);
	alongPath(handle(0.36), Math.round(n * 0.12), rand, 0.02, pts);
	// A fold line under the opening.
	alongPath(
		[
			[-0.6, -0.04],
			[0.6, -0.04],
		],
		Math.round(n * 0.06),
		rand,
		0.015,
		pts,
	);
	fill(
		[
			[-0.6, 0.03],
			[0.6, 0.03],
			[0.66, 0.84],
			[-0.66, 0.84],
		],
		n - pts.length,
		rand,
		pts,
	);
	return finish(pts, n, rand);
}

/**
 * The agents section's shape, a software factory: a sawtooth-roofed shed with a smoking chimney and lit windows,
 * and a pull request coming out of its door on a belt.
 */
function factoryGlyph(n: number, rand: () => number): V[] {
	const pts: V[] = [];
	const share = (f: number) => Math.round(n * f);
	// The shed: three sawtooth bays, the right wall open at the bottom where the belt comes out.
	alongPath(
		[
			[0.28, 0.26],
			[0.28, -0.02],
			[-0.1, -0.34],
			[-0.1, -0.02],
			[-0.48, -0.34],
			[-0.48, -0.02],
			[-0.86, -0.34],
			[-0.86, 0.62],
			[0.28, 0.62],
		],
		share(0.3),
		rand,
		0.03,
		pts,
	);
	// The chimney, rising from the first bay, and its smoke drifting right.
	alongPath(
		[
			[-0.76, -0.26],
			[-0.76, -0.72],
			[-0.6, -0.72],
			[-0.6, -0.13],
		],
		share(0.07),
		rand,
		0.025,
		pts,
	);
	for (const [x, y, r, f] of [
		[-0.66, -0.84, 0.06, 0.02],
		[-0.47, -0.88, 0.08, 0.026],
		[-0.25, -0.84, 0.1, 0.032],
	] as const)
		alongPath(arc(x, y, r, 0, Math.PI * 2, 14), share(f), rand, 0.015, pts);
	// Three lit windows, one per bay.
	for (const x of [-0.67, -0.29, 0.09])
		fill(
			[
				[x - 0.11, 0.12],
				[x + 0.11, 0.12],
				[x + 0.11, 0.36],
				[x - 0.11, 0.36],
			],
			share(0.055),
			rand,
			pts,
		);
	// The belt out of the door, on its rollers.
	alongPath(roundRect(0.3, 0.5, 0.92, 0.66, 0.08), share(0.12), rand, 0.02, pts);
	for (const x of [0.44, 0.61, 0.78]) alongPath(arc(x, 0.58, 0.035, 0, Math.PI * 2, 8), share(0.015), rand, 0.01, pts);
	// The pull request riding it: an outline and a filled mark inside.
	const k = n - pts.length;
	alongPath(roundRect(0.48, 0.2, 0.74, 0.46, 0.04), Math.round(k * 0.6), rand, 0.02, pts);
	fill(
		[
			[0.56, 0.28],
			[0.66, 0.28],
			[0.66, 0.38],
			[0.56, 0.38],
		],
		k - Math.round(k * 0.6),
		rand,
		pts,
	);
	return pts;
}

/** The agents section's shape: the software factory, bold, with few parts and one direction. */
export function graphShape(n: number, rand: () => number): Shape {
	return finish(factoryGlyph(n, rand), n, rand);
}

/** Web performance: a gauge, a strong rim, the fast end of the dial filled, the needle well into it. */
export function gaugeShape(n: number, rand: () => number): Shape {
	const pts: V[] = [];
	const [cx, cy, r] = [0, 0.34, 0.86];
	alongPath(arc(cx, cy, r, Math.PI, Math.PI * 2, 48), Math.round(n * 0.28), rand, 0.03, pts);
	alongPath(arc(cx, cy, r - 0.1, Math.PI, Math.PI * 2, 40), Math.round(n * 0.14), rand, 0.02, pts);
	// The fast end of the dial, filled in as a band.
	fill(
		[
			...arc(cx, cy, r - 0.16, Math.PI * 1.66, Math.PI * 2, 16),
			...arc(cx, cy, r - 0.34, Math.PI * 2, Math.PI * 1.66, 16),
		],
		Math.round(n * 0.16),
		rand,
		pts,
	);
	// Three ticks on the slow side.
	for (const f of [0, 0.22, 0.44]) {
		const a = Math.PI * (1 + f);
		alongPath(
			[
				[cx + Math.cos(a) * (r - 0.18), cy + Math.sin(a) * (r - 0.18)],
				[cx + Math.cos(a) * (r - 0.32), cy + Math.sin(a) * (r - 0.32)],
			],
			Math.round(n * 0.025),
			rand,
			0.025,
			pts,
		);
	}
	// The needle, the base line and the hub.
	const na = Math.PI * 1.8;
	for (const o of [-0.025, 0.025])
		alongPath(
			[
				[cx - Math.sin(na) * o, cy + Math.cos(na) * o],
				[cx + Math.cos(na) * (r - 0.24), cy + Math.sin(na) * (r - 0.24)],
			],
			Math.round(n * 0.06),
			rand,
			0.02,
			pts,
		);
	alongPath(
		[
			[-0.86, cy + 0.04],
			[0.86, cy + 0.04],
		],
		Math.round(n * 0.07),
		rand,
		0.02,
		pts,
	);
	alongPath(arc(cx, cy, 0.09, 0, Math.PI * 2, 16), n - pts.length, rand, 0.02, pts);
	return finish(pts, n, rand);
}
