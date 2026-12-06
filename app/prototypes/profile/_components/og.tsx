import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import { profile } from "../_data/profile";

export const ogSize = { width: 1200, height: 630 };

const fontDir = join(process.cwd(), "node_modules/geist/dist/fonts/geist-sans");

/** Shared 1200x630 card: eyebrow, large title, footer line. Rendered at build. */
export async function renderOgImage({ eyebrow, title }: { eyebrow: string; title: string }) {
	const [regular, semibold] = await Promise.all([
		readFile(join(fontDir, "Geist-Regular.ttf")),
		readFile(join(fontDir, "Geist-SemiBold.ttf")),
	]);

	return new ImageResponse(
		(
			<div
				style={{
					width: "100%",
					height: "100%",
					display: "flex",
					flexDirection: "column",
					justifyContent: "space-between",
					padding: 72,
					background: "#fbfbfa",
					color: "#171717",
					fontFamily: "Geist",
				}}
			>
				<div style={{ display: "flex", fontSize: 28, color: "#0f6b62", fontWeight: 600 }}>
					{eyebrow}
				</div>
				<div
					style={{
						display: "flex",
						fontSize: title.length > 48 ? 60 : 72,
						fontWeight: 600,
						lineHeight: 1.1,
						letterSpacing: "-0.02em",
					}}
				>
					{title}
				</div>
				<div
					style={{
						display: "flex",
						justifyContent: "space-between",
						fontSize: 26,
						color: "#525252",
						borderTop: "2px solid #e5e5e3",
						paddingTop: 28,
					}}
				>
					<span>{profile.name}</span>
					<span>
						{profile.role} · {profile.location.city}
					</span>
				</div>
			</div>
		),
		{
			...ogSize,
			fonts: [
				{ name: "Geist", data: regular, weight: 400, style: "normal" },
				{ name: "Geist", data: semibold, weight: 600, style: "normal" },
			],
		},
	);
}
