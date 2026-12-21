import type { Mark } from "../_lib/card-grid";
import { mulberry32 } from "../_lib/dots";
import face from "./face.json";
import { type FaceSet, faceShape } from "./shapes";

/**
 * The hero's portrait for the link previews: the desktop sample and seed, dots sized by tone, and the hero's shares of
 * colour (about one dot in twenty ochre, a quarter quiet ink).
 */
export function faceMarks(): Mark[] {
	const rand = mulberry32(7);
	const portrait = faceShape((face as FaceSet).desktop, rand);
	const marks: Mark[] = [];
	for (let i = 0; i < portrait.xy.length / 2; i++) {
		const r = rand();
		marks.push({
			x: portrait.xy[i * 2],
			y: portrait.xy[i * 2 + 1],
			r: 0.65 + (portrait.tone?.[i] ?? 0) * 0.8,
			tone: r < 0.05 ? "signal" : r < 0.3 ? "ink" : "name",
			opacity: r >= 0.05 && r < 0.3 ? 0.85 : 1,
		});
	}
	return marks;
}
