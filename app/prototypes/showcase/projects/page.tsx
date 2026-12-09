import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { Mark } from "../_components/mark";
import { JsonLd, PageBar, PageHead, Shell } from "../_components/shell";
import { type Entry, entryName, entryPath, entryTitle, entryWhen } from "../_data/entries";
import { OPEN_SOURCE, PROJECTS, SIDE_PROJECTS, STARTUPS } from "../_data/projects";
import { StarBadge } from "../_components/star-badge";
import { WORK } from "../_data/work";
import { BASE, type SearchParams, type View, absolute, href, viewFrom } from "../_lib/site";
import { projectsMarkdown } from "../_lib/markdown";
import { PROJECTS_PAGE } from "../_data/pages";
import { ProjectMarginNote } from "../_frames/v4-notes";

export const metadata: Metadata = {
	title: "Projects",
	description:
		"Roles at Vercel and Virgin Experience Days, the open-source enterprise-commerce storefront, ListedAI, a startup I built and exited, and side projects: Smaki Azji, land-visualizer and places-visited.",
	alternates: { canonical: `${BASE}/projects` },
	openGraph: { title: "Projects", url: `${BASE}/projects` },
};

function Row({ entry, view, when, featured }: { entry: Entry; view: View; when: boolean; featured?: boolean }) {
	const shot = entry.shots.find((s) => s.kind === "desktop");
	const classes = ["list-row", "list-row--marked", when ? "" : "list-row--nowhen", featured ? "list-row--featured" : ""]
		.filter(Boolean)
		.join(" ");
	return (
		<li>
			<Link className={classes} href={href(view, entryPath(entry))}>
				{when ? <span className="list-row__when">{entryWhen(entry) ?? "Dates to come"}</span> : null}
				<Mark slug={entry.slug} />
				<span className="list-row__main">
					<span className="list-row__title">
						{entry.kind === "project" && entry.owner ? <span className="list-row__owner">{entry.owner}</span> : null}
						{entryName(entry)}
					</span>
					{entry.kind === "work" && entry.company ? <span className="list-row__sub">{entry.company}</span> : null}
					<span className="list-row__summary">{entry.summary}</span>
					{featured && entry.kind === "project" && entry.stars ? (
						<span className="list-row__facts">
							<StarBadge stars={entry.stars} link={false} />
						</span>
					) : null}
				</span>
				{shot ? (
					<span className="list-row__thumb">
						<Image src={shot.src} alt="" sizes={featured ? "400px" : "224px"} placeholder="blur" />
					</span>
				) : null}
			</Link>
			{entry.kind === "project" ? <ProjectMarginNote frame={view.frame} slug={entry.slug} /> : null}
		</li>
	);
}

export default async function ProjectsPage({ searchParams }: { searchParams: SearchParams }) {
	const view = await viewFrom(searchParams);
	const ld = {
		"@context": "https://schema.org",
		"@type": "CollectionPage",
		name: "Projects",
		url: absolute("/projects"),
		hasPart: [...WORK, ...PROJECTS].map((entry) => ({ "@type": "WebPage", name: entryTitle(entry), url: absolute(entryPath(entry)) })),
	};
	return (
		<Shell view={view} path="/projects" markdown={projectsMarkdown()}>
			<JsonLd data={ld} />
			<PageBar palette={view.palette} current="projects" />
			<main id="main">
				<PageHead title={PROJECTS_PAGE.title} lead={PROJECTS_PAGE.lead} />
				<div className="container lists">
					<section className="list-group" aria-labelledby="work-head">
						<h2 id="work-head" className="list-group__title">Work</h2>
						<ol className="list">
							{WORK.map((entry) => (
								<Row key={entry.slug} entry={entry} view={view} when />
							))}
						</ol>
					</section>
					<section className="list-group" aria-labelledby="oss-head">
						<h2 id="oss-head" className="list-group__title">Open source</h2>
						<ol className="list">
							{OPEN_SOURCE.map((entry) => (
								<Row key={entry.slug} entry={entry} view={view} when={false} featured />
							))}
						</ol>
					</section>
					<section className="list-group" aria-labelledby="startup-head">
						<h2 id="startup-head" className="list-group__title">Startup</h2>
						<ol className="list">
							{STARTUPS.map((entry) => (
								<Row key={entry.slug} entry={entry} view={view} when={false} featured />
							))}
						</ol>
					</section>
					<section className="list-group" aria-labelledby="side-head">
						<h2 id="side-head" className="list-group__title">Side projects</h2>
						<ol className="list">
							{SIDE_PROJECTS.map((entry) => (
								<Row key={entry.slug} entry={entry} view={view} when={false} />
							))}
						</ol>
					</section>
				</div>
			</main>
		</Shell>
	);
}
