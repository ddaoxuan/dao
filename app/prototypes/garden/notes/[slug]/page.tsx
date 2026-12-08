import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { findEntry, notes } from "../../_content";
import { EntryArticle } from "../../_components/EntryArticle";

type Props = { params: Promise<{ slug: string }> };

// No `dynamicParams = false`: in Next 15.1 that 404s unknown slugs before the page
// runs, so the root's default 404 renders instead of the garden's not-found.tsx.
// Unknown and wrong-kind slugs reach notFound() below, which keeps the garden 404.

export function generateStaticParams() {
	return notes.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const note = findEntry((await params).slug, "note");
	return note ? { title: note.title, description: note.summary } : {};
}

export default async function NotePage({ params }: Props) {
	const note = findEntry((await params).slug, "note");
	if (!note) notFound();
	return <EntryArticle entry={note} />;
}
