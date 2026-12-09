import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { Article } from "../../_article/article";
import type { TocItem } from "../../_article/toc";
import { formatDate } from "../../_article/format";
import { StarBadge } from "../../_components/star-badge";
import { Mark } from "../../_components/mark";
import { JsonLd, PageBar, Shell } from "../../_components/shell";
import {
	ENTRIES,
	type Entry,
	adjacentEntries,
	entryBySlug,
	entryName,
	entryPath,
	entryTitle,
	entryWhen,
} from "../../_data/entries";
import type { Shot } from "../../_data/types";
import { BASE, type SearchParams, absolute, href, viewFrom } from "../../_lib/site";
import { entryMarkdown } from "../../_lib/markdown";

type Params = Promise<{ slug: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
	return ENTRIES.map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
	const entry = entryBySlug((await params).slug);
	if (!entry) return {};
	const title = entryTitle(entry);
	const url = `${BASE}${entryPath(entry)}`;
	return {
		title,
		description: entry.summary,
		alternates: { canonical: url },
		openGraph: { title, description: entry.summary, url },
	};
}

const AUTHOR = { "@type": "Person", name: "Dawid Dao Xuan", url: absolute("") };

function jsonLd(entry: Entry) {
	const url = absolute(entryPath(entry));
	if (entry.kind === "project") {
		return {
			"@context": "https://schema.org",
			"@type": "CreativeWork",
			name: entryTitle(entry),
			description: entry.summary,
			...(entry.links[0] ? { url: entry.links[0].href } : {}),
			mainEntityOfPage: url,
			author: AUTHOR,
		};
	}
	return {
		"@context": "https://schema.org",
		"@type": "WebPage",
		name: entryTitle(entry),
		description: entry.summary,
		url,
		...(entry.company ? { about: { "@type": "Organization", name: entry.company } } : {}),
		author: AUTHOR,
		...(entry.published?.length
			? {
					hasPart: entry.published.map((piece) => ({
						"@type": "Article",
						headline: piece.title,
						url: piece.href,
						datePublished: piece.date,
						author: AUTHOR,
						publisher: { "@type": "Organization", name: "Vercel", url: "https://vercel.com" },
					})),
				}
			: {}),
	};
}

function Frame({ shot, priority, phone }: { shot: Shot; priority?: boolean; phone?: boolean }) {
	return (
		<div className={phone ? "article-frame article-frame--phone" : "article-frame"}>
			<Image
				src={shot.src}
				alt={shot.alt}
				sizes={phone ? "300px" : "(max-width: 64rem) 100vw, 1024px"}
				priority={priority}
				placeholder="blur"
			/>
		</div>
	);
}

function Figure({ entry }: { entry: Entry }) {
	const lead = entry.shots.find((shot) => shot.kind === "desktop");
	const mobile = entry.shots.find((shot) => shot.kind === "mobile");
	if (!lead) return null;
	if (!mobile) return <Frame shot={lead} priority />;
	return (
		<Tabs defaultValue="desktop" className="tabs article-figure-tabs">
			<TabsList aria-label="Screenshot size">
				<TabsTab value="desktop">Desktop</TabsTab>
				<TabsTab value="mobile">Mobile</TabsTab>
			</TabsList>
			<TabsPanel value="desktop">
				<Frame shot={lead} priority />
			</TabsPanel>
			<TabsPanel value="mobile">
				<Frame shot={mobile} phone />
			</TabsPanel>
		</Tabs>
	);
}

function ToCome({ label, line }: { label: string; line: string }) {
	return (
		<div className="prose-tocome">
			<span className="fill">{label}</span>
			<p>{line}</p>
		</div>
	);
}

function List({ items, ordered }: { items: string[]; ordered?: boolean }) {
	const Tag = ordered ? "ol" : "ul";
	return (
		<Tag className="prose-list">
			{items.map((item) => (
				<li key={item}>{item}</li>
			))}
		</Tag>
	);
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
	return (
		<>
			<h2 id={id} className="prose-heading prose-h2">
				{title}
				<a className="prose-anchor" href={`#${id}`} aria-label={`Link to this section: ${title}`}>
					#
				</a>
			</h2>
			{children}
		</>
	);
}

const SECTIONS: TocItem[] = [
	{ id: "context", text: "Context" },
	{ id: "owned", text: "What I owned" },
	{ id: "built", text: "What I built" },
	{ id: "impact", text: "Impact" },
];

export default async function ProjectPage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
	const { slug } = await params;
	const entry = entryBySlug(slug);
	if (!entry) notFound();
	const view = await viewFrom(searchParams);
	const { prev, next } = adjacentEntries(slug);
	const detail = entry.shots.filter((shot) => shot.kind === "desktop")[1];
	const when = entryWhen(entry);
	const live = entry.links[0];

	const meta = (
		<>
			{entry.kind === "work" ? (
				<>
					<span>{when ?? "Dates to come"}</span>
					{entry.company ? (
						live ? (
							<a className="article__company" href={live.href} target="_blank" rel="noopener noreferrer">
								<Mark slug={entry.slug} size="sm" />
								{entry.company}
							</a>
						) : (
							<span>{entry.company}</span>
						)
					) : null}
				</>
			) : (
				<span>{when}</span>
			)}
			{entry.kind === "project" && entry.stars ? <StarBadge stars={entry.stars} /> : null}
			{entry.kind === "project"
				? entry.facts
						.filter((fact) => fact.term !== "Site")
						.map((fact) => (
							<span key={fact.term}>
								{fact.term}: {fact.detail}
							</span>
						))
				: null}
		</>
	);

	return (
		<Shell view={view} path={entryPath(entry)} markdown={entryMarkdown(entry)}>
			<JsonLd data={jsonLd(entry)} />
			<PageBar palette={view.palette} current="projects" />
			<Article
				back={{ label: "All projects", href: href(view, "/projects") }}
				mark={<Mark slug={entry.slug} size="lg" />}
				note={
					entry.kind === "work" && entry.published?.length ? (
						<>
							{entry.published.map((piece) => (
								<p key={piece.href}>
									Published:{" "}
									<a href={piece.href} target="_blank" rel="noopener noreferrer">
										{piece.title}
									</a>{" "}
									<span className="article__note-meta">
										({piece.series ? `${piece.series}, ` : ""}
										{piece.site}, {formatDate(piece.date)})
									</span>
								</p>
							))}
						</>
					) : undefined
				}
				title={
					<>
						{entry.kind === "project" && entry.owner ? <span className="article__owner">{entry.owner}</span> : null}
						{entryName(entry)}
					</>
				}
				lead={entry.summary}
				meta={meta}
				link={live && entry.kind === "project" ? { label: live.label, href: live.href } : undefined}
				figure={<Figure entry={entry} />}
				toc={SECTIONS}
				after={
					<nav className="pager" aria-label="More projects">
						{prev ? (
							<Link className="pager__link" href={href(view, entryPath(prev))} rel="prev">
								<span className="pager__label">Previous</span>
								<span className="pager__title">{entryTitle(prev)}</span>
							</Link>
						) : null}
						{next ? (
							<Link className="pager__link pager__link--next" href={href(view, entryPath(next))} rel="next">
								<span className="pager__label">Next</span>
								<span className="pager__title">{entryTitle(next)}</span>
							</Link>
						) : null}
					</nav>
				}
			>
				<Section id="context" title="Context">
					{entry.context ? (
						entry.context.map((line) => <p key={line}>{line}</p>)
					) : (
						<ToCome label="Context to come" line="What the company or product is, and where I fitted in." />
					)}
				</Section>
				<Section id="owned" title="What I owned">
					{entry.owned ? (
						<List items={entry.owned} />
					) : (
						<ToCome label="Role and scope to come" line="My role, the decisions I made, and who I worked with." />
					)}
				</Section>
				<Section id="built" title="What I built">
					{entry.built ? (
						<List items={entry.built} ordered />
					) : (
						<ToCome label="Details to come" line="What I built, with screenshots where I can share them." />
					)}
					{detail ? (
						<figure className="article-inline-shot">
							<Frame shot={detail} />
							<figcaption>{detail.alt}</figcaption>
						</figure>
					) : null}
				</Section>
				<Section id="impact" title="Impact">
					{entry.impact ? (
						<List items={entry.impact} />
					) : (
						<ToCome label="Impact to come" line="What changed because of the work, with numbers where I can share them." />
					)}
				</Section>
			</Article>
		</Shell>
	);
}
