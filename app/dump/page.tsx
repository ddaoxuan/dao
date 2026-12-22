import type { Metadata } from "next";
import Link from "next/link";

import { Blocks } from "../_article/blocks";
import { formatShortDate, readingLabel } from "../_article/format";
import { JsonLd, PageBar, PageHead, Shell } from "../_components/shell";
import { ExternalLink } from "lucide-react";

import { KIND_LABEL, feedOrder, readingMinutes } from "../_data/dump";
import type { DumpEntry } from "../_data/dump-types";
import { dumpLd } from "../_lib/jsonld";
import { pageMetadata } from "../_lib/metadata";
import { href } from "../_lib/site";
import { DUMP_PAGE } from "../_data/pages";

export const metadata: Metadata = pageMetadata({
	title: DUMP_PAGE.title,
	description: DUMP_PAGE.description,
	path: "/dump",
});

function Entry({ entry }: { entry: DumpEntry }) {
	const permalink = href(`/dump/${entry.slug}`);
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
		</li>
	);
}

export default function DumpPage() {
	return (
		<Shell>
			<JsonLd data={dumpLd()} />
			<PageBar current="dump" />
			<main id="main">
				<PageHead title={DUMP_PAGE.title} lead={DUMP_PAGE.lead} />
				<div className="container lists">
					<ol className="feed">
						{feedOrder().map((entry) => (
							<Entry key={entry.slug} entry={entry} />
						))}
					</ol>
				</div>
			</main>
		</Shell>
	);
}
