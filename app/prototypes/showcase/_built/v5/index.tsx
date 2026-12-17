import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";

import { StarBadge } from "../../_components/star-badge";
import { FEATURED, SIDE_PROJECTS } from "../../_data/projects";
import type { ProjectEntry } from "../../_data/types";
import type { View } from "../../_lib/site";
import { projectHref, shotsOf } from "../parts";
import { CUTS, HALFTONE } from "./crops";
import { Cut } from "./cut";
import "./v5.css";

const halftone = { "--dots-down": HALFTONE.down, "--dots-left": HALFTONE.left } as CSSProperties;

/** One picture cut into five slices, each a close crop of that project's own screen. */
export function Built5({ view }: { view: View }) {
	return (
		<div className="b5">
			<Cut style={halftone}>
				{[...FEATURED, ...SIDE_PROJECTS].map((project) => (
					<Slice key={project.slug} project={project} view={view} />
				))}
			</Cut>
		</div>
	);
}

function Slice({ project, view }: { project: ProjectEntry; view: View }) {
	const { desktop } = shotsOf(project);
	const { slice, band } = CUTS[project.slug];
	const live = project.links[0];
	const crop = {
		"--sx": slice.x / 2160,
		"--sy": slice.y / 1350,
		"--sk": slice.k,
		"--bx": band.x / 2160,
		"--by": band.y / 1350,
		"--bk": band.k,
	} as CSSProperties;

	return (
		<li className="b5__slice" data-slug={project.slug} data-featured={project.group === "side" ? undefined : ""} style={crop}>
			<div className="b5__pane">
				<div className="b5__art" aria-hidden="true">
					{desktop ? <Image className="b5__shot" src={desktop.src} alt="" sizes="(max-width: 44rem) 1080px, 2160px" quality={85} placeholder="blur" /> : null}
					<span className="b5__grade" />
				</div>
				<div className="b5__foot">
					<span className="b5__dots" aria-hidden="true" />
					<div className="b5__head">
						<p className="b5__label">{project.label}</p>
						<h3 className="b5__name">
							{project.owner ? <span className="b5__owner">{project.owner}</span> : null}
							<Link className="built-link b5__link" href={projectHref(view, project)}>
								{project.title}
							</Link>
						</h3>
					</div>
					<p className="b5__summary">{project.summary}</p>
					<p className="b5__links">
						{project.stars ? <StarBadge stars={project.stars} /> : null}
						{live ? (
							<a className="textlink" href={live.href} target="_blank" rel="noopener noreferrer">
								{live.label}
							</a>
						) : null}
					</p>
				</div>
			</div>
		</li>
	);
}
