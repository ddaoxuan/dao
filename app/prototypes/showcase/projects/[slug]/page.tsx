import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CaseStudy } from "../../_case/case-study";
import { casePath, caseTitle } from "../../_case/names";
import { PROJECTS, projectBySlug } from "../../_data/projects";
import { BASE, paletteFrom, type SearchParams } from "../../_lib/site";

type Params = Promise<{ slug: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
	return PROJECTS.map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
	const entry = projectBySlug((await params).slug);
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

export default async function ProjectPage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
	const { slug } = await params;
	const entry = projectBySlug(slug);
	if (!entry) notFound();
	const palette = await paletteFrom(searchParams);
	return <CaseStudy entry={entry} others={PROJECTS.filter((other) => other.slug !== slug)} palette={palette} />;
}
