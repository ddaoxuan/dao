import { readFileSync } from "node:fs";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import { type Grid, type Slot, type Tone, prompt } from "./card-grid";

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

const svg = (markup: string) => `data:image/svg+xml;base64,${Buffer.from(markup).toString("base64")}`;

/**
 * The real logos a role's preview carries, unmodified, in the light variant each company publishes for dark grounds:
 * Vercel's symbol as published (76 × 65), and Virgin Experience Days' white badge, the file the site's mark uses. Sizes
 * are in cap heights of the prompt. A company with no logo gets its monogram in dots instead.
 */
const LOGOS = {
	vercel: {
		src: svg(
			'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 76 65"><path d="M37.5274 0L75.0548 65H0L37.5274 0Z" fill="#FFFFFF"/></svg>',
		),
		width: 76 / 65,
		height: 1,
	},
	"virgin-experience-days": {
		src: `data:image/svg+xml;base64,${readFileSync(join(process.cwd(), "app/_images/marks/virgin-experience-days.svg"), "base64")}`,
		width: (118 / 46) * 1.2,
		height: 1.2,
	},
};

/** A preview: the grid centred on the field, `span` pixels across its longer side, with a logo laid over it. */
export function previewImage(grid: Grid, span = 1000, logo?: { src: string; slot: Slot }) {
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
		<div style={{ display: "flex", position: "relative", width: "100%", height: "100%", background: FIELD }}>
			<svg width={OG_SIZE.width} height={OG_SIZE.height} viewBox={`0 0 ${OG_SIZE.width} ${OG_SIZE.height}`}>
				{dots}
			</svg>
			{logo ? (
				// oxlint-disable-next-line nextjs/no-img-element -- Satori draws <img>, not next/image
				<img
					src={logo.src}
					alt=""
					width={logo.slot.w * pitch}
					height={logo.slot.h * pitch}
					style={{ position: "absolute", left: x0 + logo.slot.x * pitch, top: y0 + logo.slot.y * pitch }}
				/>
			) : null}
		</div>,
		OG_SIZE,
	);
}

/** A role's preview: the pager prompt with the company's logo, or its monogram in dots when it has none. */
export function promptImage(mark: keyof typeof LOGOS | { monogram: string }) {
	if (typeof mark !== "string") return previewImage(prompt(mark).grid);
	const { src, width, height } = LOGOS[mark];
	const { grid, slot } = prompt({ logo: { width, height } });
	return previewImage(grid, 1000, slot ? { src, slot } : undefined);
}
