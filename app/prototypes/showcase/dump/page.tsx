import type { Metadata } from "next";
import Link from "next/link";

import { Blocks } from "../_article/blocks";
import { formatShortDate, readingLabel } from "../_article/format";
import { JsonLd, PageBar, PageHead, Shell } from "../_components/shell";
import { ExternalLink } from "lucide-react";

import { DUMP, KIND_LABEL, feedOrder, readingMinutes } from "../_data/dump";
import type { DumpEntry } from "../_data/dump-types";
import { BASE, type SearchParams, type View, absolute, href, viewFrom } from "../_lib/site";
import { dumpMarkdown } from "../_lib/markdown";
import { DUMP_PAGE } from "../_data/pages";
import { SourceMarginNote } from "../_frames/v4-notes";

export const metadata: Metadata = {
	title: "Dump",
	description: "Short notes, things I learned, links and snippets on AI agents, software factories and Next.js e-commerce.",
	alternates: { canonical: `${BASE}/dump` },
	openGraph: { title: "Dump", url: `${BASE}/dump` },
};

function Entry({ entry, view }: { entry: DumpEntry; view: View }) {
	const permalink = href(view, `/dump/${entry.slug}`);
	return (
		<li className="feed-item" id={entry.slug}>
			<p className="feed-item__when">
				<time dateTime={entry.date}>{formatShortDate(entry.date)}</time>
				<span className="feed-item__kind">{entry.external ? entry.external.site : KIND_LABEL[entry.kind]}</span>
			</p>
			<article className="feed-item__body" aria-labelledby={`${entry.slug}-title`}>
				<h2 id={`${entry.slug}-title`} className="feed-item__title">
					{entry.external ? (
						<a href={entry.external.href} target="_blank" rel="noopener noreferrer">
							{entry.title}
							<ExternalLink className="feed-item__out" aria-label="(opens vercel.com)" strokeWidth={2} />
						</a>
					) : entry.permalink ? (
						<Link href={permalink}>{entry.title}</Link>
					) : (
						entry.title
					)}
				</h2>
				{entry.external ? (
					<>
						<p className="feed-item__summary">{entry.summary}</p>
						<p className="feed-item__source">
							Published on {entry.external.site}
							{entry.external.series ? `, in ${entry.external.series}` : ""}
						</p>
					</>
				) : entry.permalink ? (
					<>
						<p className="feed-item__summary">{entry.summary}</p>
						<p className="feed-item__more">
							<Link className="textlink" href={permalink}>
								Read the note, {readingLabel(readingMinutes(entry))}
							</Link>
						</p>
					</>
				) : (
					<div className="prose prose--feed">
						{entry.link ? (
							<p className="feed-item__link">
								<a href={entry.link.href} target="_blank" rel="noopener noreferrer">
									{entry.link.label}
								</a>
							</p>
						) : null}
						<Blocks blocks={entry.body} />
					</div>
				)}
			</article>
			<SourceMarginNote frame={view.frame} entry={entry} />
		</li>
	);
}

export default async function DumpPage({ searchParams }: { searchParams: SearchParams }) {
	const view = await viewFrom(searchParams);
	const ld = {
		"@context": "https://schema.org",
		"@type": "CollectionPage",
		name: "Dump",
		url: absolute("/dump"),
		hasPart: [
			...DUMP.filter((entry) => entry.external).map((entry) => ({
				"@type": "Article",
				headline: entry.title,
				description: entry.summary,
				datePublished: entry.date,
				url: entry.external?.href,
				author: { "@type": "Person", name: "Dawid Dao Xuan", url: absolute("") },
				publisher: { "@type": "Organization", name: "Vercel", url: "https://vercel.com" },
			})),
			...DUMP.filter((entry) => entry.permalink).map((entry) => ({
				"@type": "BlogPosting",
				headline: entry.title,
				datePublished: entry.date,
				url: absolute(`/dump/${entry.slug}`),
			})),
		],
	};
	return (
		<Shell view={view} path="/dump" markdown={dumpMarkdown()}>
			<JsonLd data={ld} />
			<PageBar palette={view.palette} current="dump" />
			<main id="main">
				<PageHead title={DUMP_PAGE.title} lead={DUMP_PAGE.lead} />
				<div className="container lists">
					<ol className="feed">
						{feedOrder().map((entry) => (
							<Entry key={entry.slug} entry={entry} view={view} />
						))}
					</ol>
				</div>
			</main>
		</Shell>
	);
}
