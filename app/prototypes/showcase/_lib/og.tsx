import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

// Satori takes plain colour strings: the graphite tokens --color-field, --color-name and
// --color-field-ink, converted from oklch.
const FIELD = "#252729";
const PAPER = "#eeebe5";
const INK = "#d0cdc9";

/** The case-study share image: the field, the title huge, one line under it. */
export function caseImage(title: string, line: string) {
	const fontSize = title.length > 18 ? 104 : 150;
	return new ImageResponse(
		(
			<div
				style={{
					width: "100%",
					height: "100%",
					display: "flex",
					flexDirection: "column",
					justifyContent: "flex-end",
					padding: 64,
					background: FIELD,
				}}
			>
				<div style={{ fontSize, fontWeight: 700, lineHeight: 0.92, letterSpacing: -4, color: PAPER }}>{title}</div>
				<div style={{ marginTop: 40, fontSize: 34, color: INK }}>{line}</div>
			</div>
		),
		OG_SIZE,
	);
}
