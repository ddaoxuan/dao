import type { ImageResponse } from "next/og";

import { kayakMarks, landMarks, listedMarks, wokMarks } from "../../_built/preview";
import { type Grid, blocks, globe, halftone } from "../../_lib/card-grid";
import { OG_SIZE, OG_TYPE, previewImage, promptImage } from "../../_lib/og";

// Only the pages that exist get a card; any other slug is a 404, as its page is.
export const dynamicParams = false;

/**
 * Each project's picture and its alt text: its own miniature from "Things I've built" or, with none on the page, a
 * picture of what it is. Roles are in ROLES below.
 */
const PICTURES: Record<string, { alt: string; grid: () => Grid }> = {
	"enterprise-commerce": {
		alt: "The enterprise-commerce demo's kayak in dots, its hull in ochre",
		grid: () => halftone(kayakMarks(), 36, 1.2),
	},
	listedai: {
		alt: "ListedAI's directory in dots: one category's listings in ochre, then the rest",
		grid: () => halftone(listedMarks(), 30, 1.2),
	},
	"smaki-azji": {
		alt: "A wok in dots, with noodles in ochre lifted out of it",
		grid: () => halftone(wokMarks(), 34, 1.5),
	},
	"land-visualizer": {
		alt: "A garden plan in dots: a plot with its beds and trees, the house in ochre",
		grid: () => halftone(landMarks(), 30, 1.3),
	},
	"places-visited": { alt: "A globe in dots with one pin in ochre", grid: globe },
};
/** A role's picture: the pager prompt in dots, with the company's real logo, or its monogram when it has none. */
const ROLES: Record<string, { alt: string; draw: () => ImageResponse }> = {
	vercel: { alt: "A shell prompt in dots with the Vercel logo and an ochre cursor", draw: () => promptImage("vercel") },
	"virgin-experience-days": {
		alt: "A shell prompt in dots with the Virgin Experience Days logo and an ochre cursor",
		draw: () => promptImage("virgin-experience-days"),
	},
	devzone: {
		alt: "A shell prompt in dots: DZ, for Devzone, and an ochre cursor",
		draw: () => promptImage({ monogram: "DZ" }),
	},
};

/** dynamicParams keeps every slug to an entry; the blocks of /projects stand in for one with no picture yet. */
const FALLBACK = { alt: "Building blocks in dots: three cubes and one on top in ochre", grid: blocks };

/** The image's id; Next puts it in the image's URL (…/opengraph-image/card). */
const ID = "card";

/** One image per page, so each gets its own alt text. */
export function generateImageMetadata({ params }: { params: { slug: string } }) {
	const alt = (ROLES[params.slug] ?? PICTURES[params.slug] ?? FALLBACK).alt;
	return [{ id: ID, alt, size: OG_SIZE, contentType: OG_TYPE }];
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
	const { slug } = await params;
	const role = ROLES[slug];
	return role ? role.draw() : previewImage((PICTURES[slug] ?? FALLBACK).grid());
}
