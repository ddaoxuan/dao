import Link from "next/link";

import { StarBadge } from "../../_components/star-badge";
import { PROJECTS } from "../../_data/projects";
import type { ProjectEntry } from "../../_data/types";
import type { View } from "../../_lib/site";
import { projectHref } from "../parts";
import { type Category, Directory } from "./directory";
import { Globe } from "./globe";
import { Plot } from "./plot";
import { Storefront } from "./storefront";
import { Wok } from "./wok";
import "./v2.css";

/** As listed in the sidebar of ListedAI's home page. A tool can sit in more than one category. */
const LISTINGS = 5618;
const CATEGORIES: Category[] = [
	{ name: "Audio & Music", count: 382 },
	{ name: "Business", count: 1811 },
	{ name: "Compliance", count: 92 },
	{ name: "Conversational Intelligence", count: 617 },
	{ name: "Software Development & IT", count: 1042 },
	{ name: "Education & Information", count: 591 },
	{ name: "Image & Design", count: 1012 },
	{ name: "Lifestyle & Entertainment", count: 765 },
	{ name: "Machine Learning", count: 566 },
	{ name: "Marketing", count: 851 },
];

function Words({ project, view }: { project: ProjectEntry; view: View }) {
	const live = project.links[0];
	return (
		<div className="b2-words">
			<p className="b2-words__kind">{project.label}</p>
			<h3>
				{project.owner ? <span className="b2-words__owner">{project.owner}</span> : null}
				<Link className="built-link" href={projectHref(view, project)}>
					{project.title}
				</Link>
			</h3>
			<p className="b2-words__summary">{project.summary}</p>
			<p className="b2-words__links">
				{project.stars ? <StarBadge stars={project.stars} /> : null}
				<a className="textlink" href={live.href} target="_blank" rel="noopener noreferrer">
					{live.label}
				</a>
			</p>
		</div>
	);
}

/** Each project as a small working piece of itself, drawn in the dots and hairlines of the rest of the site. */
export function Built2({ view }: { view: View }) {
	const [commerce, listed, smaki, land, places] = PROJECTS;
	return (
		<div className="b2" key={view.palette}>
			<article className="b2-commerce">
				<Storefront product="Inflatable Whitewater Kayak" price="$983.00">
					<Words project={commerce} view={view} />
				</Storefront>
			</article>
			<article className="b2-dir">
				<Words project={listed} view={view} />
				<Directory total={LISTINGS} categories={CATEGORIES} start="Image & Design" />
			</article>
			<div className="b2-home">
				<article className="b2-wok">
					<Wok />
					<Words project={smaki} view={view} />
				</article>
				<article className="b2-plot">
					<Words project={land} view={view} />
					<Plot />
				</article>
				<article className="b2-globe">
					<Globe />
					<Words project={places} view={view} />
				</article>
			</div>
		</div>
	);
}
