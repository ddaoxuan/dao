import { permalinkEntries } from "../../_data/dump";
import { note } from "../../_lib/card-grid";
import { OG_SIZE, OG_TYPE, previewImage } from "../../_lib/og";

export const alt = "A short note in dots: a title and a few lines, one phrase in ochre";
export const size = OG_SIZE;
export const contentType = OG_TYPE;
// Only the pages that exist get a card; any other slug is a 404, as its page is.
export const dynamicParams = false;

export function generateStaticParams() {
	return permalinkEntries().map((entry) => ({ slug: entry.slug }));
}

/** Every note shows the dump's own picture: the title beside it says which note it is. */
export default function Image() {
	return previewImage(note(), 900);
}
