import Image from "next/image";
import Link from "next/link";

import { Mark } from "../_components/mark";
import { StarBadge } from "../_components/star-badge";
import type { ProjectEntry } from "../_data/types";
import { type View, href } from "../_lib/site";

export const projectHref = (view: View, project: ProjectEntry) => href(view, `/projects/${project.slug}`);

export function shotsOf(project: ProjectEntry) {
	return {
		desktop: project.shots.find((shot) => shot.kind === "desktop"),
		phone: project.shots.find((shot) => shot.kind === "mobile"),
	};
}

/** A project's screenshot, with its phone shot standing in front of the corner when there is one. */
export function Screens({ project, sizes, phone = true }: { project: ProjectEntry; sizes: string; phone?: boolean }) {
	const shots = shotsOf(project);
	if (!shots.desktop) return null;
	return (
		<span className="screens" data-phone={phone && shots.phone ? "" : undefined}>
			<span className="screens__desktop">
				<Image src={shots.desktop.src} alt="" sizes={sizes} placeholder="blur" />
			</span>
			{phone && shots.phone ? (
				<span className="screens__phone">
					<Image src={shots.phone.src} alt="" sizes="240px" placeholder="blur" />
				</span>
			) : null}
		</span>
	);
}

export function Kind({ project }: { project: ProjectEntry }) {
	return (
		<p className="built-kind">
			<Mark slug={project.slug} />
			{project.label}
		</p>
	);
}

/** The star badge and the link out. The case study itself is linked from the title. */
export function Extras({ project }: { project: ProjectEntry }) {
	const live = project.links[0];
	return (
		<p className="built-extras">
			{project.stars ? <StarBadge stars={project.stars} /> : null}
			{live ? (
				<a className="textlink" href={live.href} target="_blank" rel="noopener noreferrer">
					{live.label}
				</a>
			) : null}
		</p>
	);
}

export function Name({ project, view }: { project: ProjectEntry; view: View }) {
	return (
		<h3 className="built-name">
			{project.owner ? <span className="built-owner">{project.owner}</span> : null}
			<Link className="built-link" href={projectHref(view, project)}>
				{project.title}
			</Link>
		</h3>
	);
}
