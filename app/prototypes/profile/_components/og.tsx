import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import { profile } from "../_data/profile";
import { bandStops, coverArt } from "./cover-art";
import { ogTokens as t } from "./og-tokens";

export const ogSize = { width: 1200, height: 630 };

// next/og cannot read next/font, so the cards load Geist from the geist
// package already in the project. Rendered at build time.
const fontDir = join(process.cwd(), "node_modules/geist/dist/fonts");

async function fonts() {
	const [sans, mono] = await Promise.all([
		readFile(join(fontDir, "geist-sans/Geist-Medium.ttf")),
		readFile(join(fontDir, "geist-mono/GeistMono-Regular.ttf")),
	]);
	return [
		{ name: "Geist", data: sans, weight: 500 as const, style: "normal" as const },
		{ name: "Geist Mono", data: mono, weight: 400 as const, style: "normal" as const },
	];
}

/** The slug's light bands, as one gradient (satori renders linear gradients). */
function Bands({ slug, width, height, radius = 12 }: { slug: string; width: number; height: number; radius?: number }) {
	return (
		<div
			style={{
				width,
				height,
				borderRadius: radius,
				backgroundImage: bandStops(coverArt(slug), t.heat),
			}}
		/>
	);
}

/** Cover art alone, full bleed, for a post's cover image. */
export async function renderCover(slug: string, size = ogSize) {
	return new ImageResponse(
		(
			<div
				style={{
					width: "100%",
					height: "100%",
					display: "flex",
					background: t.paper,
				}}
			>
				<Bands slug={slug} width={size.width} height={size.height} radius={0} />
			</div>
		),
		{ ...size, fonts: await fonts() },
	);
}

/** 1200x630 share card: the slug's light bands on the right, the title in Geist on the left. */
export async function renderOgImage({
	kicker,
	title,
	slug,
}: {
	kicker: string;
	title: string;
	slug: string;
}) {
	return new ImageResponse(
		(
			<div
				style={{
					width: "100%",
					height: "100%",
					display: "flex",
					background: t.paper,
					color: t.ink,
					fontFamily: "Geist",
				}}
			>
				<div
					style={{
						display: "flex",
						flexDirection: "column",
						justifyContent: "space-between",
						width: 640,
						padding: "72px 0 72px 72px",
					}}
				>
					<div style={{ display: "flex", fontFamily: "Geist Mono", fontSize: 24, color: t.muted }}>
						{kicker}
					</div>
					<div
						style={{
							display: "flex",
							fontSize: title.length > 40 ? 58 : 76,
							lineHeight: 1.04,
							letterSpacing: "-0.03em",
						}}
					>
						{title}
					</div>
					<div style={{ display: "flex", fontSize: 24, color: t.muted }}>
						{profile.name}, {profile.role} at {profile.employer.name}
					</div>
				</div>
				<div style={{ display: "flex", alignItems: "center", padding: "48px 48px 48px 24px" }}>
					<Bands slug={slug} width={464} height={534} />
				</div>
			</div>
		),
		{ ...ogSize, fonts: await fonts() },
	);
}
