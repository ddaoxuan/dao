import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import { profile } from "../_data/profile";
import { ogTokens as t } from "./og-tokens";

export const ogSize = { width: 1200, height: 630 };

// next/og cannot read next/font, so the cards load static Geologica cuts from
// the folder (_fonts, SIL OFL). Rendered at build time.
const fontDir = join(process.cwd(), "app/prototypes/profile/_fonts");

/** 1200x630 card in Vantage: steel ground, Geologica 300, corner ticks, one lime mark. */
export async function renderOgImage({ kicker, title }: { kicker: string; title: string }) {
	const [light, regular] = await Promise.all([
		readFile(join(fontDir, "Geologica-300.ttf")),
		readFile(join(fontDir, "Geologica-400.ttf")),
	]);

	const tick = (pos: Record<string, number>, sides: string[]) => (
		<div
			style={{
				position: "absolute",
				width: 24,
				height: 24,
				...pos,
				...Object.fromEntries(sides.map((side) => [side, `2px solid ${t.rule}`])),
			}}
		/>
	);

	return new ImageResponse(
		(
			<div
				style={{
					position: "relative",
					width: "100%",
					height: "100%",
					display: "flex",
					flexDirection: "column",
					justifyContent: "space-between",
					padding: 88,
					background: t.paper,
					color: t.ink,
					fontFamily: "Geologica",
				}}
			>
				{tick({ top: 40, left: 40 }, ["borderTop", "borderLeft"])}
				{tick({ top: 40, right: 40 }, ["borderTop", "borderRight"])}
				{tick({ bottom: 40, left: 40 }, ["borderBottom", "borderLeft"])}
				{tick({ bottom: 40, right: 40 }, ["borderBottom", "borderRight"])}
				<div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 28, fontWeight: 400 }}>
					<span style={{ width: 12, height: 12, borderRadius: 6, background: t.accent }} />
					<span>{kicker}</span>
				</div>
				<div
					style={{
						display: "flex",
						fontSize: title.length > 40 ? 72 : 96,
						fontWeight: 300,
						lineHeight: 1.02,
						letterSpacing: "-0.035em",
						maxWidth: 1000,
					}}
				>
					{title}
				</div>
				<div style={{ display: "flex", fontSize: 26, fontWeight: 400, color: t.muted }}>
					{title === profile.name
						? `${profile.role} at ${profile.employer.name}, ${profile.location.city}`
						: `${profile.name}, ${profile.role} at ${profile.employer.name}`}
				</div>
			</div>
		),
		{
			...ogSize,
			fonts: [
				{ name: "Geologica", data: light, weight: 300, style: "normal" },
				{ name: "Geologica", data: regular, weight: 400, style: "normal" },
			],
		},
	);
}
