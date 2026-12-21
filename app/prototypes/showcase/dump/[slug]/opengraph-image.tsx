import { dumpBySlug, permalinkEntries } from "../../_data/dump";
import { OG_SIZE, caseImage } from "../../_lib/og";

export const alt = "A note by Dawid Dao Xuan";
export const size = OG_SIZE;
export const contentType = "image/png";
// Only the pages that exist get a card; any other slug is a 404, as its page is.
export const dynamicParams = false;

export function generateStaticParams() {
	return permalinkEntries().map((entry) => ({ slug: entry.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
	const entry = dumpBySlug((await params).slug);
	return caseImage(entry?.title ?? "Dump", "A note by Dawid Dao Xuan");
}
