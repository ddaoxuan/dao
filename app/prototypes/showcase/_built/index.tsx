import Link from "next/link";

import { StarBadge } from "../_components/star-badge";
import { projectBySlug } from "../_data/projects";
import type { ProjectEntry } from "../_data/types";
import { href } from "../_lib/site";
import { type Category, Directory } from "./directory";
import { Globe } from "./globe";
import { Storefront } from "./storefront";
import { Wok } from "./wok";
import "./built.css";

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

function Words({ project }: { project: ProjectEntry }) {
	const live = project.links[0];
	return (
		<div className="built-words">
			<p className="built-words__kind">{project.label}</p>
			<h3>
				{project.owner ? <span className="built-words__owner">{project.owner}</span> : null}
				<Link className="built-link" href={href(`/projects/${project.slug}`)}>
					{project.title}
				</Link>
			</h3>
			<p className="built-words__summary">{project.summary}</p>
			<p className="built-words__links">
				{project.stars ? <StarBadge stars={project.stars} /> : null}
				<a className="textlink" href={live.href} target="_blank" rel="noopener noreferrer">
					{live.label}
				</a>
			</p>
		</div>
	);
}

/** Each project as a small working piece of itself, drawn in the dots and hairlines of the rest of the site. */
export function Built() {
	// land-visualizer stays on /projects; the home page keeps the four that read best as miniatures.
	const [commerce, listed, smaki, places] = ["enterprise-commerce", "listedai", "smakiazjisiemianowice", "places-visited"].map((slug) => {
		const project = projectBySlug(slug);
		if (!project) throw new Error(`No project ${slug}`);
		return project;
	});
	return (
		<div className="built">
			<article className="built-commerce">
				<Storefront product="Inflatable Whitewater Kayak" price="$983.00">
					<Words project={commerce} />
				</Storefront>
			</article>
			<article className="built-dir">
				<Words project={listed} />
				<Directory total={LISTINGS} categories={CATEGORIES} start="Image & Design" />
			</article>
			<div className="built-home">
				<article className="built-wok">
					<Wok />
					<Words project={smaki} />
				</article>
				<article className="built-globe">
					<Globe />
					<Words project={places} />
				</article>
			</div>
		</div>
	);
}
