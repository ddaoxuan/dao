import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { JsonLd, PageBar, PageHead, Shell } from "../_components/shell";
import { type Entry, entryName, entryPath, entryTitle, entryWhen } from "../_data/entries";
import { PROJECTS } from "../_data/projects";
import { WORK } from "../_data/work";
import { BASE, type SearchParams, absolute, href, paletteFrom } from "../_lib/site";
import type { Palette } from "../palettes";

export const metadata: Metadata = {
	title: "Projects",
	description: "Roles at Vercel and Virgin Experience Days, and things I built: Smaki Azji, enterprise-commerce, land-visualizer and places-visited.",
	alternates: { canonical: `${BASE}/projects` },
	openGraph: { title: "Projects", url: `${BASE}/projects` },
};

function Row({ entry, palette }: { entry: Entry; palette: Palette }) {
	const shot = entry.shots.find((s) => s.kind === "desktop");
	const when = entryWhen(entry);
	return (
		<li>
			<Link className="list-row" href={href(palette, entryPath(entry))}>
				<span className="list-row__when">{when ?? "Dates to come"}</span>
				<span className="list-row__main">
					<span className="list-row__title">
						{entry.kind === "project" && entry.owner ? <span className="list-row__owner">{entry.owner}</span> : null}
						{entryName(entry)}
					</span>
					{entry.kind === "work" && entry.company ? <span className="list-row__sub">{entry.company}</span> : null}
					<span className="list-row__summary">{entry.summary}</span>
				</span>
				{shot ? (
					<span className="list-row__thumb">
						<Image src={shot.src} alt="" sizes="224px" placeholder="blur" />
					</span>
				) : null}
			</Link>
		</li>
	);
}

export default async function ProjectsPage({ searchParams }: { searchParams: SearchParams }) {
	const palette = await paletteFrom(searchParams);
	const ld = {
		"@context": "https://schema.org",
		"@type": "CollectionPage",
		name: "Projects",
		url: absolute("/projects"),
		hasPart: [...WORK, ...PROJECTS].map((entry) => ({ "@type": "WebPage", name: entryTitle(entry), url: absolute(entryPath(entry)) })),
	};
	return (
		<Shell palette={palette} path="/projects">
			<JsonLd data={ld} />
			<PageBar palette={palette} current="projects" />
			<main id="main">
				<PageHead title="Projects" lead="Where I’ve worked, and things I’ve built on the side." />
				<div className="container lists">
					<section className="list-group" aria-labelledby="work-head">
						<h2 id="work-head" className="list-group__title">Work</h2>
						<ol className="list">
							{WORK.map((entry) => (
								<Row key={entry.slug} entry={entry} palette={palette} />
							))}
						</ol>
					</section>
					<section className="list-group" aria-labelledby="built-head">
						<h2 id="built-head" className="list-group__title">Built</h2>
						<ol className="list">
							{PROJECTS.map((entry) => (
								<Row key={entry.slug} entry={entry} palette={palette} />
							))}
						</ol>
					</section>
				</div>
			</main>
		</Shell>
	);
}
