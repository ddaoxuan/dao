import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Article } from "../../_article/article";
import { Blocks } from "../../_article/blocks";
import { formatDate, readingLabel } from "../../_article/format";
import { JsonLd, PageBar, Shell } from "../../_components/shell";
import { adjacentPermalinks, dumpBySlug, permalinkEntries, readingMinutes } from "../../_data/dump";
import { BASE, type SearchParams, absolute, href, viewFrom } from "../../_lib/site";
import { dumpEntryMarkdown } from "../../_lib/markdown";

type Params = Promise<{ slug: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
	return permalinkEntries().map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
	const entry = dumpBySlug((await params).slug);
	if (!entry) return {};
	const url = `${BASE}/dump/${entry.slug}`;
	return {
		title: entry.title,
		description: entry.summary,
		alternates: { canonical: url },
		openGraph: { type: "article", title: entry.title, description: entry.summary, url, publishedTime: entry.date, tags: entry.tags },
	};
}

export default async function DumpEntryPage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
	const { slug } = await params;
	const entry = dumpBySlug(slug);
	if (!entry || !entry.permalink) notFound();
	const view = await viewFrom(searchParams);
	const { newer, older } = adjacentPermalinks(slug);
	const toc = entry.body.flatMap((block) => (block.type === "h2" ? [{ id: block.id, text: block.text }] : []));

	const ld = {
		"@context": "https://schema.org",
		"@type": "BlogPosting",
		headline: entry.title,
		description: entry.summary,
		datePublished: entry.date,
		keywords: entry.tags.join(", "),
		url: absolute(`/dump/${entry.slug}`),
		mainEntityOfPage: absolute(`/dump/${entry.slug}`),
		author: { "@type": "Person", name: "Dawid Dao Xuan", url: absolute("") },
	};

	return (
		<Shell view={view} path={`/dump/${entry.slug}`} markdown={dumpEntryMarkdown(entry)}>
			<JsonLd data={ld} />
			<PageBar palette={view.palette} current="dump" />
			<Article
				back={{ label: "Dump", href: href(view, "/dump") }}
				title={entry.title}
				lead={entry.summary}
				meta={
					<>
						<time dateTime={entry.date}>{formatDate(entry.date)}</time>
						<span>{readingLabel(readingMinutes(entry))}</span>
					</>
				}
				toc={toc}
				after={
					<nav className="pager" aria-label="More notes">
						{newer ? (
							<Link className="pager__link" href={href(view, `/dump/${newer.slug}`)} rel="prev">
								<span className="pager__label">Newer</span>
								<span className="pager__title">{newer.title}</span>
							</Link>
						) : null}
						{older ? (
							<Link className="pager__link pager__link--next" href={href(view, `/dump/${older.slug}`)} rel="next">
								<span className="pager__label">Older</span>
								<span className="pager__title">{older.title}</span>
							</Link>
						) : null}
					</nav>
				}
			>
				<Blocks blocks={entry.body} />
			</Article>
		</Shell>
	);
}
