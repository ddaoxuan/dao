import { Button } from "@ui-sdk/react/button";
import Image from "next/image";
import Link from "next/link";

import { Mark } from "../_components/mark";
import { StarBadge } from "../_components/star-badge";
import { FEATURED, SIDE_PROJECTS } from "../_data/projects";
import { type View, href } from "../_lib/site";

/** Layout 0: the earlier stack, two large paper cards and a grid of tiles. */
export function Cards({ view }: { view: View }) {
	return (
		<>
			{FEATURED.map((project) => {
				const shot = project.shots.find((s) => s.kind === "desktop");
				const live = project.links[0];
				return (
					<article key={project.slug} className="featured card--paper">
						<div className="card__inner">
							<div className="card__text">
								<p className="card__kind">
									<Mark slug={project.slug} />
									{project.label}
								</p>
								<h3>
									{project.owner ? <span className="card__owner">{project.owner}</span> : null}
									{project.title}
								</h3>
								<p className="card__line">{project.summary}</p>
								{project.stars ? <StarBadge stars={project.stars} /> : null}
								<p className="card__actions">
									<Button className="button" render={<Link href={href(view, `/projects/${project.slug}`)} />}>
										How I built it
									</Button>
									{live ? (
										<a className="textlink" href={live.href} target="_blank" rel="noopener noreferrer">
											{live.label}
										</a>
									) : null}
								</p>
							</div>
							{shot ? (
								<figure className="card__shot" data-kind="product">
									<Image src={shot.src} alt={shot.alt} sizes="(max-width: 60rem) 92vw, 760px" placeholder="blur" />
								</figure>
							) : null}
						</div>
					</article>
				);
			})}

			<div className="side">
				<h3 className="side__title">Side projects</h3>
				<ul className="side__grid">
					{SIDE_PROJECTS.map((project) => {
						const shot = project.shots.find((s) => s.kind === "desktop");
						return (
							<li key={project.slug}>
								<Link className="side__tile" href={href(view, `/projects/${project.slug}`)}>
									{shot ? (
										<span className="side__shot">
											<Image src={shot.src} alt="" sizes="(max-width: 40rem) 92vw, (max-width: 60rem) 46vw, 640px" placeholder="blur" />
										</span>
									) : null}
									<span className="side__name">
										<Mark slug={project.slug} />
										<span className="side__label">{project.title}</span>
									</span>
									<span className="side__line">{project.summary}</span>
								</Link>
							</li>
						);
					})}
				</ul>
			</div>
		</>
	);
}
