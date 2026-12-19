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
	employer,
	entryBySlug,
	entryName,
	entryPath,
	entryTitle,
	positionLine,
	workDates,
} from "../../_data/entries";
import type { Shot } from "../../_data/types";
import { BASE, absolute, href } from "../../_lib/site";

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
				sizes={phone ? "(max-width: 40rem) 60vw, 300px" : "(max-width: 64rem) 100vw, 1024px"}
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
		<div className="article-figure-pair">
			<Frame shot={lead} priority />
			<Frame shot={mobile} phone />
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

/** The case study's sections, in order. One with nothing real to say yet is left out, not shown as a blank. */
function sections(entry: Entry, detail: Shot | undefined): TocItem[] {
	const all = [
		{ id: "context", text: "Context", shown: Boolean(entry.context?.length) },
		{ id: "owned", text: "What I owned", shown: Boolean(entry.owned?.length) },
		{ id: "built", text: "What I built", shown: Boolean(entry.built?.length || detail) },
		{ id: "impact", text: "Impact", shown: Boolean(entry.impact?.length) },
		{ id: "published", text: "Published", shown: entry.kind === "work" && Boolean(entry.published?.length) },
	];
	return all.filter((section) => section.shown).map(({ id, text }) => ({ id, text }));
}

export default async function ProjectPage({ params }: { params: Params }) {
	const { slug } = await params;
	const entry = entryBySlug(slug);
	if (!entry) notFound();
	const { prev, next } = adjacentEntries(slug);
	const detail = entry.shots.filter((shot) => shot.kind === "desktop")[1];
	const live = entry.links[0];

	const meta = (
		<>
			{entry.kind === "work" ? (
				<>
					<span>{workDates(entry)}</span>
					{entry.company ? (
						live ? (
							<a className="article__company" href={live.href} target="_blank" rel="noopener noreferrer">
								<Mark slug={entry.slug} size="sm" />
								{entry.company}
							</a>
						) : (
							<span>{entry.company}</span>
						)
					) : (
						<span>{employer(entry)}</span>
					)}
					{entry.positions.length === 1 && entry.company ? <span>{entry.positions[0].terms}</span> : null}
				</>
			) : (
				<>
					<span>{entry.label}</span>
					{entry.period ? <span>{entry.period}</span> : null}
				</>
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
		<Shell>
			<JsonLd data={jsonLd(entry)} />
			<PageBar current="projects" />
			<Article
				back={{ label: "All projects", href: href("/projects") }}
				mark={<Mark slug={entry.slug} size="lg" />}
				note={
					entry.kind === "work" && entry.positions.length > 1 ? (
						<>
							{entry.positions.map((position) => (
								<p key={position.title}>{positionLine(position)}</p>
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
				toc={sections(entry, detail)}
				after={
					<nav className="pager" aria-label="More projects">
						{prev ? (
							<Link className="pager__link" href={href(entryPath(prev))} rel="prev">
								<span className="pager__label">Previous</span>
								<span className="pager__title">{entryTitle(prev)}</span>
							</Link>
						) : null}
						{next ? (
							<Link className="pager__link pager__link--next" href={href(entryPath(next))} rel="next">
								<span className="pager__label">Next</span>
								<span className="pager__title">{entryTitle(next)}</span>
							</Link>
						) : null}
					</nav>
				}
			>
				{entry.context?.length ? (
					<Section id="context" title="Context">
						{entry.context.map((line) => (
							<p key={line}>{line}</p>
						))}
					</Section>
				) : null}
				{entry.owned?.length ? (
					<Section id="owned" title="What I owned">
						<List items={entry.owned} />
					</Section>
				) : null}
				{entry.built?.length || detail ? (
					<Section id="built" title="What I built">
						{entry.built?.length ? <List items={entry.built} ordered /> : null}
						{detail ? (
							<figure className="article-inline-shot">
								<Frame shot={detail} />
								<figcaption>{detail.alt}</figcaption>
							</figure>
						) : null}
					</Section>
				) : null}
				{entry.impact?.length ? (
					<Section id="impact" title="Impact">
						<List items={entry.impact} />
					</Section>
				) : null}
				{entry.kind === "work" && entry.published?.length ? (
					<Section id="published" title="Published">
						<ul className="prose-list">
							{[...entry.published]
								.sort((a, b) => b.date.localeCompare(a.date))
								.map((piece) => (
									<li key={piece.href}>
										<a className="textlink" href={piece.href} target="_blank" rel="noopener noreferrer">
											{piece.title}
										</a>{" "}
										<span className="prose-list__meta">
											({[piece.series, piece.site, formatDate(piece.date)].filter(Boolean).join(", ")})
										</span>
									</li>
								))}
						</ul>
					</Section>
				) : null}
			</Article>
		</Shell>
	);
}
