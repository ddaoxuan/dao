import { getImageProps } from "next/image";
import Link from "next/link";

import { StarBadge } from "../../_components/star-badge";
import { FEATURED, SIDE_PROJECTS } from "../../_data/projects";
import type { ProjectEntry } from "../../_data/types";
import type { View } from "../../_lib/site";
import { projectHref, shotsOf } from "../parts";
import { DotPicture, type PictureName } from "./dots";
import "./v1.css";

/** The picture each project is drawn as, and the point its screenshot opens on when its name is hovered or focused. */
const SCENES: Record<string, { picture: PictureName; focus: [number, number] }> = {
	"enterprise-commerce": { picture: "kayak", focus: [0.5, 0.36] },
	listedai: { picture: "robot", focus: [0.5, 0.64] },
	smakiazjisiemianowice: { picture: "wok", focus: [0.53, 0.66] },
	"land-visualizer": { picture: "plot", focus: [0.22, 0.32] },
	"places-visited": { picture: "globe", focus: [0.44, 0.2] },
};

/** Each project is a picture made of dots, carrying on from the face in the hero. */
export function Built1({ view }: { view: View }) {
	return (
		<div className="b1">
			{[...FEATURED, ...SIDE_PROJECTS].map((project) => (
				<Scene key={project.slug} project={project} view={view} />
			))}
		</div>
	);
}

/** Breaks a long repo name after its hyphen, where a person would. */
function Title({ title }: { title: string }) {
	const cut = title.indexOf("-") + 1;
	if (!cut) return title;
	return (
		<>
			{title.slice(0, cut)}
			<wbr />
			{title.slice(cut)}
		</>
	);
}

function Scene({ project, view }: { project: ProjectEntry; view: View }) {
	const { picture, focus } = SCENES[project.slug];
	const shot = shotsOf(project).desktop;
	const out = project.links[0];
	const listings = project.slug === "listedai" ? project.facts.find((fact) => fact.term === "Listings") : undefined;

	return (
		<article className={`b1__scene b1__scene--${picture}`}>
			{shot ? <DotPicture name={picture} shot={getImageProps({ src: shot.src, alt: "", width: 1920, quality: 75 }).props.src} focus={focus} /> : null}
			<div className="b1__text">
				<h3 className="b1__name">
					{project.owner ? <span className="b1__owner">{project.owner}</span> : null}
					<Link className="built-link" href={projectHref(view, project)}>
						<Title title={project.title} />
					</Link>
				</h3>
				<p className="b1__summary">{project.summary}</p>
				<p className="b1__meta">
					<span>{project.label}</span>
					{project.stars ? <StarBadge stars={project.stars} /> : null}
					{out ? (
						<a className="textlink" href={out.href} target="_blank" rel="noopener noreferrer">
							{out.label}
						</a>
					) : null}
				</p>
				{listings ? <p className="b1__fact">One dot per listing: {listings.detail}</p> : null}
			</div>
		</article>
	);
}
