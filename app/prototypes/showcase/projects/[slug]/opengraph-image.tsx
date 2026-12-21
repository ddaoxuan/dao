import { focusMarks } from "../../_focus/preview";
import { kayakMarks, landMarks, listedMarks, wokMarks } from "../../_built/preview";
import { ENTRIES } from "../../_data/entries";
import { type Grid, blocks, globe, halftone } from "../../_lib/card-grid";
import { OG_SIZE, OG_TYPE, previewImage } from "../../_lib/og";

// Only the pages that exist get a card; any other slug is a 404, as its page is.
export const dynamicParams = false;

/**
 * Each entry's picture and its alt text. A project shows its own miniature from "Things I've built" (or, with none
 * on the page, a picture of what it is); a role shows the focus shape for its work.
 */
const PICTURES: Record<string, { alt: string; grid: () => Grid }> = {
	vercel: {
		alt: "A software factory in dots: a sawtooth-roofed shed with a smoking chimney",
		grid: () => halftone(focusMarks("factory"), 30, 1.4),
	},
	"virgin-experience-days": {
		alt: "A speed gauge in dots, its needle near the top",
		grid: () => halftone(focusMarks("gauge"), 30, 1.4),
	},
	devzone: { alt: "A shopping bag in dots", grid: () => halftone(focusMarks("bag"), 30, 1.4) },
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
/** dynamicParams keeps every slug to an entry; the blocks of /projects stand in for one with no picture yet. */
const FALLBACK = { alt: "Building blocks in dots: three cubes and one on top in ochre", grid: blocks };

/** The image's id; Next puts it in the image's URL (…/opengraph-image/card). */
const ID = "card";

export function generateStaticParams() {
	return ENTRIES.map((entry) => ({ slug: entry.slug, __metadata_id__: ID }));
}

/** One image per page, so each gets its own alt text. */
export function generateImageMetadata({ params }: { params: { slug: string } }) {
	return [{ id: ID, alt: (PICTURES[params.slug] ?? FALLBACK).alt, size: OG_SIZE, contentType: OG_TYPE }];
}

export default async function Image({ params }: { params: Promise<{ slug: string }> | { slug: string } }) {
	return previewImage((PICTURES[(await params).slug] ?? FALLBACK).grid());
}
