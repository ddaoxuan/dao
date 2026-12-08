import { Button } from "@ui-sdk/react/button";
import Image from "next/image";
import Link from "next/link";

import { FrameBand, JsonLd, Shell } from "./_components/shell";
import { Hero, resolveHero } from "./_heroes";
import { Pillars, resolvePillars } from "./_pillars";
import { formatShortDate } from "./_article/format";
import { KIND_LABEL, feedOrder } from "./_data/dump";
import { PROFILE, SAME_AS } from "./_data/profile";
import { OPEN_SOURCE, SIDE_PROJECTS } from "./_data/projects";
import { Mark } from "./_components/mark";
import { HOME_PAGE } from "./_data/pages";
import { SourceMarginNote } from "./_frames/v4-notes";
import { homeMarkdown } from "./_lib/markdown";
import { SITE_URL, type SearchParams, href, viewFrom } from "./_lib/site";

const personLd = {
	"@context": "https://schema.org",
	"@type": "Person",
	name: PROFILE.name,
	jobTitle: PROFILE.role,
	worksFor: { "@type": "Organization", name: "Vercel", url: "https://vercel.com" },
	address: { "@type": "PostalAddress", addressLocality: "London", addressCountry: "GB" },
	url: SITE_URL,
	image: PROFILE.portrait,
	knowsAbout: ["AI agents", "Software factories", "Agentic engineering", "Next.js", "E-commerce", "Web performance"],
	sameAs: SAME_AS,
};

export default async function ShowcasePage({ searchParams }: { searchParams: SearchParams }) {
	const view = await viewFrom(searchParams);
	const pillars = resolvePillars((await searchParams).pillars);
	const hero = resolveHero((await searchParams).hero);
	const latest = feedOrder().slice(0, 4);

	return (
		<Shell view={view} path="" keep={`${pillars === "current" ? "" : `&pillars=${pillars}`}${hero === "current" ? "" : `&hero=${hero}`}`} markdown={homeMarkdown()}>
			<JsonLd data={personLd} />

			<Hero variant={hero} palette={view.palette} />

			<main id="main">
				<FrameBand frame={view.frame} index="01" label="Focus" />
				<Pillars variant={pillars} view={view} />

				<FrameBand frame={view.frame} index="02" label="Projects" tone="night" />

				<section className="projects" id="projects" aria-labelledby="projects-head">
					<div className="container">
						<div className="projects__head">
							<h2 id="projects-head">{HOME_PAGE.builtTitle}</h2>
							<p>{HOME_PAGE.builtLead}</p>
						</div>
						{OPEN_SOURCE.map((project) => {
							const shot = project.shots.find((s) => s.kind === "desktop");
							const live = project.links[0];
							return (
								<article key={project.slug} className="featured card--paper">
									<div className="card__inner">
										<div className="card__text">
											<h3>
												<Mark slug={project.slug} />
												{project.owner ? <span className="card__owner">{project.owner}</span> : null}
												{project.title}
											</h3>
											<p className="card__line">{project.summary}</p>
											<dl className="card__facts">
												{project.facts.slice(0, 2).map((fact) => (
													<div key={fact.term}>
														<dt>{fact.term}</dt>
														<dd>{fact.detail}</dd>
													</div>
												))}
											</dl>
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
					</div>
				</section>

				<FrameBand frame={view.frame} index="03" label="Dump" />
				<section className="latest" id="dump" aria-labelledby="dump-head">
					<div className="container">
						<div className="latest__head">
							<h2 id="dump-head">{HOME_PAGE.dumpTitle}</h2>
							<p>{HOME_PAGE.dumpLead}</p>
						</div>
						<ol className="list">
							{latest.map((entry) => {
								const inner = (
									<>
										<span className="list-row__when">
											<time dateTime={entry.date}>{formatShortDate(entry.date)}</time>
										</span>
										<span className="list-row__main">
											<span className="list-row__title">{entry.title}</span>
											<span className="list-row__sub">
												{entry.external ? `Published on ${entry.external.site}` : KIND_LABEL[entry.kind]}
											</span>
										</span>
									</>
								);
								return (
									<li key={entry.slug}>
										{entry.external ? (
											<a className="list-row list-row--compact" href={entry.external.href} target="_blank" rel="noopener noreferrer">
												{inner}
											</a>
										) : (
											<Link
												className="list-row list-row--compact"
												href={href(view, entry.permalink ? `/dump/${entry.slug}` : `/dump#${entry.slug}`)}
											>
												{inner}
											</Link>
										)}
										<SourceMarginNote frame={view.frame} entry={entry} />
									</li>
								);
							})}
						</ol>
						<p className="latest__more">
							<Button className="button button--quiet" render={<Link href={href(view, "/dump")} />}>
								The whole dump
							</Button>
						</p>
					</div>
				</section>

				<FrameBand frame={view.frame} index="04" label="About" tone="field" />
				<section className="about" id="about" aria-labelledby="about-head">
					<div className="container about__grid">
						<h2 id="about-head">About</h2>
						<div className="about__body">
							<p>{HOME_PAGE.about}</p>
							<p className="about__more">
								<Button className="button" render={<Link href={href(view, "/about")} />}>
									More about me
								</Button>
							</p>
						</div>
					</div>
				</section>
			</main>
		</Shell>
	);
}
