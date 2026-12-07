import { caseImage, OG_SIZE } from "../../_case/og";
import { PROJECTS, projectBySlug } from "../../_data/projects";

export const alt = "A project by Dawid Daoxuan";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
	return PROJECTS.map((entry) => ({ slug: entry.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> | { slug: string } }) {
	const entry = projectBySlug((await params).slug);
	if (!entry) return caseImage("Dawid Daoxuan", "Forward Deployed Engineer at Vercel");
	return caseImage(`${entry.owner ?? ""}${entry.title}`, "A project by Dawid Daoxuan");
}
