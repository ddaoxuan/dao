import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CaseStudy } from "../../_case/case-study";
import { casePath, caseTitle } from "../../_case/names";
import { WORK, workBySlug } from "../../_data/work";
import { BASE, paletteFrom, type SearchParams } from "../../_lib/site";

type Params = Promise<{ slug: string }>;

/** What photo or screenshot belongs in each work page's empty image slot. */
const SLOT_ALT: Record<string, string> = {
	vercel: "A photo of me working with a customer team, or a screenshot of an agent or software factory I built, with customer details removed.",
	"virgin-experience-days": "A screenshot of a Virgin Experience Days storefront page I worked on, on desktop.",
	earlier: "Screenshots or photos from my earlier roles.",
};

export const dynamicParams = false;

export function generateStaticParams() {
	return WORK.map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
	const entry = workBySlug((await params).slug);
	if (!entry) return {};
	const title = caseTitle(entry);
	const url = `${BASE}${casePath(entry)}`;
	return {
		title,
		description: entry.summary,
		alternates: { canonical: url },
		openGraph: { title, description: entry.summary, url },
	};
}

export default async function WorkPage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
	const { slug } = await params;
	const entry = workBySlug(slug);
	if (!entry) notFound();
	const palette = await paletteFrom(searchParams);
	return (
		<CaseStudy
			entry={entry}
			others={WORK.filter((other) => other.slug !== slug)}
			palette={palette}
			slotAlt={SLOT_ALT[slug]}
		/>
	);
}
