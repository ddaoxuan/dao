import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Article } from "../../_article/article";
import { Blocks } from "../../_article/blocks";
import { formatDate, readingLabel } from "../../_article/format";
import { JsonLd, PageBar, Shell } from "../../_components/shell";
import { adjacentPermalinks, dumpBySlug, permalinkEntries, readingMinutes } from "../../_data/dump";
import { DUMP_PAGE } from "../../_data/pages";
import { noteLd } from "../../_lib/jsonld";
import { pageMetadata } from "../../_lib/metadata";
import { href } from "../../_lib/site";

type Params = Promise<{ slug: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
	return permalinkEntries().map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
	const entry = dumpBySlug((await params).slug);
	if (!entry) return {};
	return pageMetadata({
		title: entry.title,
		description: entry.summary ?? DUMP_PAGE.description,
		path: `/dump/${entry.slug}`,
		type: "article",
		published: entry.date,
		tags: entry.tags,
	});
}

export default async function DumpEntryPage({ params }: { params: Params }) {
	const { slug } = await params;
	const entry = dumpBySlug(slug);
	if (!entry || !entry.permalink) notFound();
	const { newer, older } = adjacentPermalinks(slug);
	const toc = entry.body.flatMap((block) => (block.type === "h2" ? [{ id: block.id, text: block.text }] : []));

	return (
		<Shell>
			<JsonLd data={noteLd(entry)} />
			<PageBar current="dump" />
			<Article
				back={{ label: "Dump", href: href("/dump") }}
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
							<Link className="pager__link" href={href(`/dump/${newer.slug}`)} rel="prev">
								<span className="pager__label">Newer</span>
								<span className="pager__title">{newer.title}</span>
							</Link>
						) : null}
						{older ? (
							<Link className="pager__link pager__link--next" href={href(`/dump/${older.slug}`)} rel="next">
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
