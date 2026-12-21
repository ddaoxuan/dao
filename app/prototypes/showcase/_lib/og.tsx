import { ImageResponse } from "next/og";

import type { Grid, Tone } from "./card-grid";

/**
 * The link previews: a square of the field with one picture on it, as a dot grid, and no text. The platform prints the
 * page's title and description beside it, and pages ask for the small card (`twitter:card` summary), so the square
 * is shown at about 120 pixels. See DESIGN.md, "Link previews".
 */
export const OG_SIZE = { width: 1200, height: 1200 };
export const OG_TYPE = "image/png";

// Satori takes plain colour strings: the graphite tokens --color-field, --color-name, --color-field-ink and
// --color-signal, converted from oklch.
const FIELD = "#252729";
const TONES: Record<Tone, string> = { name: "#eeebe5", ink: "#d0cdc9", signal: "#cfaa77" };
/** Ink is the quiet tone: without its own opacity it sits back, as it does on the pages. */
const INK_OPACITY = 0.55;

/** A preview: the grid centred on the field, `span` pixels across its longer side. */
export function previewImage(grid: Grid, span = 1000) {
	const rows = grid.length;
	const cols = grid[0]?.length ?? 0;
	const pitch = span / Math.max(rows, cols);
	const x0 = (OG_SIZE.width - cols * pitch) / 2;
	const y0 = (OG_SIZE.height - rows * pitch) / 2;
	const dots = grid.flatMap((row, y) =>
		row.flatMap((cell, x) =>
			cell
				? [
						<circle
							key={`${x}-${y}`}
							cx={(x0 + (x + 0.5) * pitch).toFixed(1)}
							cy={(y0 + (y + 0.5) * pitch).toFixed(1)}
							r={(pitch * 0.42 * cell.size).toFixed(2)}
							fill={TONES[cell.tone]}
							fillOpacity={cell.opacity ?? (cell.tone === "ink" ? INK_OPACITY : 1)}
						/>,
					]
				: [],
		),
	);
	return new ImageResponse(
		(
			<div style={{ display: "flex", width: "100%", height: "100%", background: FIELD }}>
				<svg width={OG_SIZE.width} height={OG_SIZE.height} viewBox={`0 0 ${OG_SIZE.width} ${OG_SIZE.height}`}>
					{dots}
				</svg>
			</div>
		),
		OG_SIZE,
	);
}
