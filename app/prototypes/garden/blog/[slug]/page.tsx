import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { essays, findEntry } from "../../_content";
import { EntryArticle } from "../../_components/EntryArticle";

type Props = { params: Promise<{ slug: string }> };

// No `dynamicParams = false`: in Next 15.1 that 404s unknown slugs before the page
// runs, so the root's default 404 renders instead of the garden's not-found.tsx.
// Unknown and wrong-kind slugs reach notFound() below, which keeps the garden 404.

export function generateStaticParams() {
	return essays.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const essay = findEntry((await params).slug, "essay");
	return essay ? { title: essay.title, description: essay.summary } : {};
}

export default async function EssayPage({ params }: Props) {
	const essay = findEntry((await params).slug, "essay");
	if (!essay) notFound();
	return <EntryArticle entry={essay} />;
}
