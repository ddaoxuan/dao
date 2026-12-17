import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";

import { StarBadge } from "../../_components/star-badge";
import { FEATURED, PROJECTS } from "../../_data/projects";
import type { ProjectEntry } from "../../_data/types";
import type { View } from "../../_lib/site";
import { projectHref, shotsOf } from "../parts";
import { NARROW, PHONE, SLAB, WIDE, hidden } from "./geometry";
import { Stage } from "./stage";
import "./v3.css";

const ROW = [...FEATURED, ...PROJECTS.filter((project) => !FEATURED.includes(project))];
const host = (project: ProjectEntry) => new URL(project.links[0].href).host.replace(/^www\./, "");
const PHONE_LAYERS = Array.from({ length: PHONE.t / 2 + 1 }, (_, i) => i);

const sizeVars = {
	"--w": SLAB.w,
	"--shot": SLAB.shot,
	"--bar": SLAB.bar,
	"--t": SLAB.t,
	"--pw": PHONE.w,
	"--ph": PHONE.h,
} as CSSProperties;

function placeVars(i: number) {
	const wide = WIDE.places[i];
	const narrow = NARROW.places[i];
	return {
		"--x": wide.x,
		"--z": wide.z,
		"--nx": narrow.x,
		"--nz": narrow.z,
		"--px": wide.phone?.x ?? 0,
		"--pz": wide.phone?.z ?? 0,
		"--hid": hidden(WIDE, i),
		"--i": i,
	} as CSSProperties;
}

/** A screen standing on the floor. It repeats the title's link for the mouse; the legend is the real one. */
function Slab({ project, index, view }: { project: ProjectEntry; index: number; view: View }) {
	const { desktop, phone } = shotsOf(project);
	if (!desktop) return null;
	return (
		<Link className="b3-slab" data-i={index} style={placeVars(index)} href={projectHref(view, project)} tabIndex={-1} aria-hidden="true">
			<span className="b3-lift">
				<span className="b3-side" />
				<span className="b3-top" />
				<span className="b3-front">
					<span className="b3-bar">{host(project)}</span>
					<Image className="b3-shot" src={desktop.src} alt="" sizes="(min-width: 64rem) 900px, 92vw" data-sample={index} />
				</span>
				{phone ? (
					<span className="b3-phone">
						{PHONE_LAYERS.map((layer) => (
							<span className="b3-phone-layer" key={layer} style={{ "--l": layer } as CSSProperties} />
						))}
						<span className="b3-phone-front">
							<Image src={phone.src} alt="" sizes="240px" />
						</span>
					</span>
				) : null}
			</span>
		</Link>
	);
}

function Entry({ project, index, view }: { project: ProjectEntry; index: number; view: View }) {
	const live = project.links[0];
	const featured = FEATURED.includes(project);
	return (
		<li className="b3-entry" data-i={index} data-featured={featured ? "" : undefined}>
			<p className="b3-kind">{project.label}</p>
			<h3 className="b3-name">
				{project.owner ? <span className="b3-owner">{project.owner}<wbr /></span> : null}
				<Link className="built-link" href={projectHref(view, project)}>
					{project.title}
				</Link>
			</h3>
			<p className="b3-summary">{project.summary}</p>
			{featured ? (
				<p className="b3-extras">
					{project.stars ? <StarBadge stars={project.stars} /> : null}
					<a className="textlink" href={live.href} target="_blank" rel="noopener noreferrer">
						{live.label}
					</a>
				</p>
			) : null}
		</li>
	);
}

export function Built3({ view }: { view: View }) {
	return (
		<Stage
			palette={view.palette}
			style={sizeVars}
			slabs={ROW.map((project, i) => (
				<Slab key={project.slug} project={project} index={i} view={view} />
			))}
		>
			<ol className="b3-legend">
				{ROW.map((project, i) => (
					<Entry key={project.slug} project={project} index={i} view={view} />
				))}
			</ol>
		</Stage>
	);
}
