import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { Mark } from "../_components/mark";
import { JsonLd, PageBar, PageHead, Shell } from "../_components/shell";
import { type Entry, employer, entryName, entryPath, entryWhen, hasPage, workTenure } from "../_data/entries";
import { GRAVEYARD } from "../_data/graveyard";
import { OPEN_SOURCE, SIDE_PROJECTS, STARTUPS } from "../_data/projects";
import { StarBadge } from "../_components/star-badge";
import { WORK } from "../_data/work";
import { projectsLd } from "../_lib/jsonld";
import { pageMetadata } from "../_lib/metadata";
import { href } from "../_lib/site";
import { PROJECTS_PAGE } from "../_data/pages";

export const metadata: Metadata = pageMetadata({
	title: PROJECTS_PAGE.title,
	description: PROJECTS_PAGE.lead,
	path: "/projects",
});

function Row({ entry, when, featured }: { entry: Entry; when: boolean; featured?: boolean }) {
	const shot = entry.shots.find((s) => s.kind === "desktop");
	const classes = ["list-row", "list-row--marked", when ? "" : "list-row--nowhen", featured ? "list-row--featured" : ""]
		.filter(Boolean)
		.join(" ");
	const body = (
		<>
			{when ? (
				<span className="list-row__when">
					<span>{entryWhen(entry)}</span>
					{entry.kind === "work" ? <span>{workTenure(entry)}</span> : null}
				</span>
			) : null}
			<Mark slug={entry.slug} />
			<span className="list-row__main">
				<span className="list-row__title">
					{entry.kind === "project" && entry.owner ? <span className="list-row__owner">{entry.owner}</span> : null}
					{entryName(entry)}
				</span>
				{entry.kind === "work" ? <span className="list-row__sub">{employer(entry)}</span> : null}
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
		</>
	);
	return (
		<li>
			{hasPage(entry) ? (
				<Link className={classes} href={href(entryPath(entry))}>
					{body}
				</Link>
			) : (
				<div className={classes}>{body}</div>
			)}
		</li>
	);
}

export default function ProjectsPage() {
	const ld = projectsLd([...WORK, ...OPEN_SOURCE, ...STARTUPS, ...SIDE_PROJECTS].filter(hasPage));
	return (
		<Shell>
			<JsonLd data={ld} />
			<PageBar current="projects" />
			<main id="main">
				<PageHead title={PROJECTS_PAGE.title} lead={PROJECTS_PAGE.lead} />
				<div className="container lists">
					<section className="list-group" aria-labelledby="work-head">
						<h2 id="work-head" className="list-group__title">
							Work
						</h2>
						<ol className="list">
							{WORK.map((entry) => (
								<Row key={entry.slug} entry={entry} when />
							))}
						</ol>
					</section>
					<section className="list-group" aria-labelledby="oss-head">
						<h2 id="oss-head" className="list-group__title">
							Open source
						</h2>
						<ol className="list">
							{OPEN_SOURCE.map((entry) => (
								<Row key={entry.slug} entry={entry} when={false} featured />
							))}
						</ol>
					</section>
					<section className="list-group" aria-labelledby="startup-head">
						<h2 id="startup-head" className="list-group__title">
							Startup
						</h2>
						<ol className="list">
							{STARTUPS.map((entry) => (
								<Row key={entry.slug} entry={entry} when={false} featured />
							))}
						</ol>
					</section>
					<section className="list-group" aria-labelledby="side-head">
						<h2 id="side-head" className="list-group__title">
							Side projects
						</h2>
						<ol className="list">
							{SIDE_PROJECTS.map((entry) => (
								<Row key={entry.slug} entry={entry} when={false} />
							))}
						</ol>
					</section>
					<section className="list-group" id="graveyard" aria-labelledby="graveyard-head">
						<h2 id="graveyard-head" className="list-group__title">
							Graveyard
						</h2>
						<ul className="graveyard">
							{GRAVEYARD.map((name) => (
								<li key={name}>{name}</li>
							))}
						</ul>
					</section>
				</div>
			</main>
		</Shell>
	);
}
