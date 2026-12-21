import Link from "next/link";

import { StarBadge } from "../_components/star-badge";
import { HOME_BUILT } from "../_data/projects";
import type { ProjectEntry } from "../_data/types";
import { href } from "../_lib/site";
import { Directory } from "./directory";
import { CATEGORIES, LISTINGS, START } from "./listings";
import { Storefront } from "./storefront";
import { Wok } from "./wok";
import "./built.css";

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
	const [commerce, listed, smaki] = HOME_BUILT;
	return (
		<div className="built">
			<article className="built-commerce">
				<Storefront product="Inflatable Whitewater Kayak" price="$983.00">
					<Words project={commerce} />
				</Storefront>
			</article>
			<article className="built-dir">
				<Words project={listed} />
				<Directory total={LISTINGS} categories={CATEGORIES} start={START} />
			</article>
			<article className="built-wok">
				<Wok />
				<Words project={smaki} />
			</article>
		</div>
	);
}
