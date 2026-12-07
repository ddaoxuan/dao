import { ENTRIES, entryBySlug, entryTitle } from "../../_data/entries";
import { OG_SIZE, caseImage } from "../../_lib/og";

export const alt = "A project by Dawid Daoxuan";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
	return ENTRIES.map((entry) => ({ slug: entry.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
	const entry = entryBySlug((await params).slug);
	if (!entry) return caseImage("Dawid Daoxuan", "Forward Deployed Engineer at Vercel");
	return caseImage(entryTitle(entry), entry.kind === "work" ? "A role, by Dawid Daoxuan" : "A project by Dawid Daoxuan");
}
