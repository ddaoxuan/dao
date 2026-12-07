import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

// Satori takes plain colour strings; these match app/prototypes/showcase/opengraph-image.tsx
// (the default ink palette's --color-field, --color-name and --color-field-ink).
const FIELD = "#1e2c44";
const PAPER = "#f3ecdf";
const INK = "#d9d1c2";

/** The showcase share card: field colour, a huge title, one line under it. */
export function ogCard(title: string, line: string) {
	const fontSize = title.length > 28 ? 104 : 160;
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
				<div
					style={{
						fontSize,
						fontWeight: 700,
						lineHeight: 0.92,
						letterSpacing: -fontSize / 25,
						color: PAPER,
						maxWidth: 1000,
					}}
				>
					{title}
				</div>
				<div style={{ marginTop: 40, fontSize: 34, color: INK }}>{line}</div>
			</div>
		),
		OG_SIZE,
	);
}
