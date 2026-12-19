/*
 * The hero's portrait in dots. It is sampled once at authoring time (face-sample.mjs → face.json);
 * here it becomes a Shape like every other dot shape (see _lib/dots.ts).
 */
import { type Shape, type V, finish } from "../_lib/dots";

export type FaceSet = { desktop: number[]; mobile: number[] };

/**
 * The sampled portrait: flat [x, y, t, …] in thousandths, nudged so the head sits centred.
 * With n, a random subset of n dots (the stipple order is already random).
 */
export function faceShape(flat: number[], rand: () => number, n = flat.length / 3): Shape {
	const pts: V[] = [];
	const tones: number[] = [];
	for (let i = 0; i < flat.length; i += 3) {
		pts.push([flat[i] / 1000 + 0.12, flat[i + 1] / 1000]);
		tones.push(flat[i + 2] / 9);
	}
	return finish(pts, Math.min(n, pts.length), rand, tones);
}
