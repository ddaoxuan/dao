import { caseName } from "../../_case/names";
import { caseImage, OG_SIZE } from "../../_case/og";
import { WORK, workBySlug } from "../../_data/work";

export const alt = "A work case study by Dawid Daoxuan";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
	return WORK.map((entry) => ({ slug: entry.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> | { slug: string } }) {
	const entry = workBySlug((await params).slug);
	if (!entry) return caseImage("Dawid Daoxuan", "Forward Deployed Engineer at Vercel");
	const line = entry.role && entry.company ? `At ${entry.company}, Dawid Daoxuan` : "Dawid Daoxuan";
	return caseImage(caseName(entry), line);
}
