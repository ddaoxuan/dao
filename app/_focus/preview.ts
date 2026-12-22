import type { Mark } from "../_lib/card-grid";
import { mulberry32 } from "../_lib/dots";
import { bagShape, gaugeShape, graphShape } from "./shapes";

const SHAPES = { factory: graphShape, bag: bagShape, gauge: gaugeShape };

/**
 * A focus section's shape for the link previews: the software factory (agents), the bag (e-commerce) or the gauge
 * (web performance), from the page's geometry, with about one dot in twelve in ochre as on the page.
 */
export function focusMarks(name: keyof typeof SHAPES, n = 1200): Mark[] {
	const shape = SHAPES[name](n, mulberry32(3));
	const pick = mulberry32(19);
	return Array.from({ length: n }, (_, i) => ({
		x: shape.xy[i * 2],
		y: shape.xy[i * 2 + 1],
		r: 1,
		tone: pick() < 0.08 ? "signal" : "name",
	}));
}
