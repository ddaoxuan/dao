import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import { profile } from "../_data/profile";
import { ogTokens as t } from "./og-tokens";

export const ogSize = { width: 1200, height: 630 };

// next/og cannot read next/font, so the cards load the same faces from the
// folder (_fonts, SIL OFL). Rendered at build time.
const fontDir = join(process.cwd(), "app/prototypes/profile/_fonts");

/** 1200x630 card in the Formwork drawing pour: a ruled sheet, Oswald capitals, one red. */
export async function renderOgImage({ kicker, title }: { kicker: string; title: string }) {
	const [oswald, archivo] = await Promise.all([
		readFile(join(fontDir, "Oswald-Bold.ttf")),
		readFile(join(fontDir, "Archivo-Medium.ttf")),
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
					background: t.paper,
					color: t.ink,
					fontFamily: "Archivo",
				}}
			>
				<div
					style={{
						display: "flex",
						justifyContent: "space-between",
						alignItems: "center",
						paddingBottom: 24,
						borderBottom: `6px solid ${t.ink}`,
						fontSize: 28,
					}}
				>
					<span style={{ fontFamily: "Oswald", textTransform: "uppercase" }}>{profile.name}</span>
					<span style={{ color: t.muted }}>{kicker}</span>
				</div>
				<div
					style={{
						display: "flex",
						fontFamily: "Oswald",
						fontSize: title.length > 40 ? 76 : 96,
						lineHeight: 1.02,
						textTransform: "uppercase",
						maxWidth: 1000,
					}}
				>
					{title}
				</div>
				<div
					style={{
						display: "flex",
						justifyContent: "space-between",
						alignItems: "center",
						fontSize: 26,
						color: t.muted,
					}}
				>
					<span>
						{profile.role} at {profile.employer.name}, {profile.location.city}
					</span>
					<span style={{ width: 96, height: 12, background: t.accent }} />
				</div>
			</div>
		),
		{
			...ogSize,
			fonts: [
				{ name: "Oswald", data: oswald, weight: 700, style: "normal" },
				{ name: "Archivo", data: archivo, weight: 500, style: "normal" },
			],
		},
	);
}
