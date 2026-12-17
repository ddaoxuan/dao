import Image from "next/image";
import Link from "next/link";
import { type CSSProperties, Fragment, type ReactNode } from "react";

import { StarBadge } from "../../_components/star-badge";
import { PROJECTS } from "../../_data/projects";
import type { ProjectEntry } from "../../_data/types";
import type { View } from "../../_lib/site";
import { projectHref } from "../parts";
import { Sentence } from "./sentence";
import "./v4.css";

/**
 * A window cut from one of a project's screenshots. It sits in the summary right after the word it
 * shows. `at` is the cut's top left corner and `width` its width, as fractions of the screenshot;
 * `pan` is how far it drifts, in the same units. `size` is the window in the line, in ems. The first
 * cut of a project is the one that opens to the whole screenshot.
 */
type Cut = {
	after: string;
	shot: number;
	at: [number, number];
	width: number;
	pan: [number, number];
	size: [number, number];
	round?: boolean;
};

const CUTS: Record<string, Cut[]> = {
	"enterprise-commerce": [
		{ after: "storefront", shot: 0, at: [0.618, 0.268], width: 0.3, pan: [-0.035, 0], size: [2.75, 1.16] },
		{ after: "Shopify", shot: 0, at: [0.739, 0.551], width: 0.157, pan: [0, 0], size: [2.25, 1.16] },
	],
	listedai: [
		{ after: "AI tools", shot: 0, at: [0.273, 0.514], width: 0.46, pan: [0.245, 0], size: [4.1, 1.16] },
		{ after: "category,", shot: 0, at: [0.012, 0.572], width: 0.178, pan: [0, 0.29], size: [2.5, 1.16] },
	],
	smakiazjisiemianowice: [{ after: "Vietnamese", shot: 0, at: [0.552, 0.644], width: 0.25, pan: [0.07, 0], size: [2.2, 1.16] }],
	"land-visualizer": [{ after: "garden", shot: 0, at: [0.447, 0.478], width: 0.355, pan: [0, 0.015], size: [1.98, 1.16] }],
	"places-visited": [{ after: "globe", shot: 0, at: [0.314, 0.2], width: 0.372, pan: [0, 0], size: [1.16, 1.16], round: true }],
};

function Window({ project, cut, opens }: { project: ProjectEntry; cut: Cut; opens: boolean }) {
	const shot = project.shots[cut.shot];
	if (!shot) return null;
	const style = {
		"--w": `${cut.size[0]}em`,
		"--h": `${cut.size[1]}em`,
		"--x": cut.at[0],
		"--y": cut.at[1],
		"--r": cut.width,
		"--px": `${cut.pan[0] * -100}%`,
		"--py": `${cut.pan[1] * -100}%`,
	} as CSSProperties;
	return (
		<span className="b4__slot" data-opens={opens ? "" : undefined} data-round={cut.round ? "" : undefined} style={style} aria-hidden="true">
			<span className="b4__window">
				<span className="b4__shot">
					<Image src={shot.src} alt="" sizes="(max-width: 60rem) 400px, 640px" />
				</span>
			</span>
		</span>
	);
}

/**
 * Good line ends: an article or pronoun holds on to the word after it, and a hyphenated word
 * stays whole.
 */
function set(text: string): ReactNode[] {
	return text
		.replace(/(^|\s)(A|An|I|I’m|The|a|my|it)\s/g, "$1$2\u00a0")
		.replace(/\s(it[.,])/g, "\u00a0$1")
		.split(/([^\s\u00a0]+-[^\s\u00a0]+)/)
		.map((part, i) =>
			i % 2 ? (
				<span className="b4__whole" key={i}>
					{part}
				</span>
			) : (
				part
			),
		);
}

/** The summary, word for word, with each window set straight after the word it shows. */
function Summary({ project }: { project: ProjectEntry }) {
	const parts: ReactNode[] = [];
	let rest = project.summary;
	(CUTS[project.slug] ?? []).forEach((cut, i) => {
		const at = rest.indexOf(cut.after);
		if (at < 0) return;
		parts.push(
			<Fragment key={cut.after}>
				{set(rest.slice(0, at))}
				<span className="b4__whole">
					{cut.after}
					<Window project={project} cut={cut} opens={i === 0} />
				</span>
			</Fragment>,
		);
		rest = rest.slice(at + cut.after.length);
	});
	return (
		<p className="b4__summary">
			{parts}
			{set(rest)}
		</p>
	);
}

function Item({ project, view }: { project: ProjectEntry; view: View }) {
	const lead = project.group !== "side";
	const live = project.links[0];
	return (
		<li className="b4__item" data-lead={lead ? "" : undefined}>
			<div className="b4__head">
				<h3 className="b4__name">
					<Link className="b4__link" href={projectHref(view, project)}>
						{project.owner ? (
							<>
								<span className="b4__owner">{project.owner}</span>
								<wbr />
							</>
						) : null}
						<span className="b4__title">{project.title}</span>
					</Link>
				</h3>
				<span className="b4__kind">{project.label}</span>
			</div>{" "}
			<Summary project={project} />
			{lead && project.stars ? (
				<>
					{" "}
					<StarBadge stars={project.stars} />
				</>
			) : null}
			{lead && live ? (
				<>
					{" "}
					<a className="b4__out" href={live.href} target="_blank" rel="noopener noreferrer">
						{live.label}
					</a>
				</>
			) : null}
		</li>
	);
}

export function Built4({ view }: { view: View }) {
	return (
		<Sentence>
			{PROJECTS.map((project) => (
				<Fragment key={project.slug}>
					<Item project={project} view={view} />{" "}
				</Fragment>
			))}
		</Sentence>
	);
}
