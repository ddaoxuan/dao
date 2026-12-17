import { ImageResponse } from "next/og";

export const alt = "Dawid Dao Xuan, Forward Deployed Engineer at Vercel";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Satori takes plain colour strings; these approximate the ink palette the images were drawn in
// (--color-field, --color-name and --color-field-ink).
const FIELD = "#1e2c44";
const PAPER = "#f3ecdf";
const INK = "#d9d1c2";

export default function OpengraphImage() {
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
				<div style={{ fontSize: 180, fontWeight: 700, lineHeight: 0.86, letterSpacing: -8, color: PAPER }}>
					Dawid
				</div>
				<div style={{ fontSize: 180, fontWeight: 700, lineHeight: 0.86, letterSpacing: -8, color: PAPER }}>
					Dao Xuan
				</div>
				<div style={{ marginTop: 40, fontSize: 38, fontWeight: 700, color: PAPER }}>
					AI agents, software factories, Next.js e-commerce
				</div>
				<div style={{ marginTop: 12, fontSize: 30, color: INK }}>
					Forward Deployed Engineer at Vercel, based in London
				</div>
			</div>
		),
		size,
	);
}
