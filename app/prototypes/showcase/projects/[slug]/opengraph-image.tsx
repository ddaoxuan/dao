import { focusMarks } from "../../_focus/preview";
import { kayakMarks, landMarks, listedMarks, wokMarks } from "../../_built/preview";
import { ENTRIES } from "../../_data/entries";
import { type Grid, blocks, globe, halftone, screens } from "../../_lib/card-grid";
import { OG_SIZE, OG_TYPE, previewImage } from "../../_lib/og";

export const alt = "The role's or project's picture, in dots";
export const size = OG_SIZE;
export const contentType = OG_TYPE;
// Only the pages that exist get a card; any other slug is a 404, as its page is.
export const dynamicParams = false;

/**
 * Each entry's picture. A project shows its own miniature from "Things I've built" (or, with none on the page, a
 * picture of what it is); a role shows the focus shape for its work.
 */
const PICTURES: Record<string, () => Grid> = {
	vercel: () => halftone(focusMarks("factory"), 30, 1.4),
	"virgin-experience-days": () => halftone(focusMarks("gauge"), 30, 1.4),
	devzone: () => halftone(focusMarks("bag"), 30, 1.4),
	"self-employed": screens,
	"enterprise-commerce": () => halftone(kayakMarks(), 36, 1.2),
	listedai: () => halftone(listedMarks(), 30, 1.2),
	"smaki-azji": () => halftone(wokMarks(), 34, 1.5),
	"land-visualizer": () => halftone(landMarks(), 30, 1.3),
	"places-visited": globe,
};

export function generateStaticParams() {
	return ENTRIES.map((entry) => ({ slug: entry.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
	const picture = PICTURES[(await params).slug];
	// dynamicParams keeps every slug to an entry; the blocks of /projects stand in for one with no picture yet.
	return previewImage(picture ? picture() : blocks());
}
