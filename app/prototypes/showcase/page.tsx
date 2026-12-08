import { Button } from "@ui-sdk/react/button";
import Image from "next/image";
import Link from "next/link";

import { JsonLd, Shell, TopBar } from "./_components/shell";
import { Pillars, resolvePillars } from "./_pillars";
import { formatShortDate } from "./_article/format";
import { KIND_LABEL, feedOrder } from "./_data/dump";
import { PROFILE, SAME_AS } from "./_data/profile";
import { SocialRow } from "./_components/social-row";
import { OPEN_SOURCE, SIDE_PROJECTS } from "./_data/projects";
import { Mark } from "./_components/mark";
import portrait from "./_images/portrait.jpg";
import { SITE_URL, type SearchParams, href, paletteFrom } from "./_lib/site";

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
	const palette = await paletteFrom(searchParams);
	const pillars = resolvePillars((await searchParams).pillars);
	const latest = feedOrder().slice(0, 4);

	return (
		<Shell palette={palette} path="" keep={pillars === "current" ? "" : `&pillars=${pillars}`}>
			<JsonLd data={personLd} />

			<header className="hero" id="top">
				<TopBar palette={palette} current="home" />

				<div className="container hero__stage">
					<figure className="hero__portrait">
						<Image
							src={portrait}
							alt="Dawid Daoxuan in a black roll-neck, in profile, in front of a green wall."
							priority
							sizes="(max-width: 40rem) 62vw, 420px"
						/>
					</figure>
					<h1 className="hero__name">
						<span className="hero__line hero__line--1">
							<span>Dawid</span>
						</span>{" "}
						<span className="hero__line hero__line--2">
							<span>Daoxuan</span>
						</span>
					</h1>
					<div className="hero__foot">
						<p className="hero__lead">
							<strong className="hero__tagline">{PROFILE.tagline}</strong>
							<span className="hero__role">{PROFILE.lead}</span>
						</p>
						<SocialRow className="hero__social" />
					</div>
				</div>
			</header>

			<main id="main">
				<Pillars variant={pillars} palette={palette} />

				<section className="projects" id="projects" aria-labelledby="projects-head">
					<div className="container">
						<div className="projects__head">
							<h2 id="projects-head">Things I’ve built</h2>
							<p>An open-source storefront I help build, then a startup, a restaurant site I run and two apps for home.</p>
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
												<Button className="button" render={<Link href={href(palette, `/projects/${project.slug}`)} />}>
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
											<Link className="side__tile" href={href(palette, `/projects/${project.slug}`)}>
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

				<section className="latest" id="dump" aria-labelledby="dump-head">
					<div className="container">
						<div className="latest__head">
							<h2 id="dump-head">From the dump</h2>
							<p>Short notes, things I learned, links and snippets. One is published on vercel.com; the rest are samples for now.</p>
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
												href={href(palette, entry.permalink ? `/dump/${entry.slug}` : `/dump#${entry.slug}`)}
											>
												{inner}
											</Link>
										)}
									</li>
								);
							})}
						</ol>
						<p className="latest__more">
							<Button className="button button--quiet" render={<Link href={href(palette, "/dump")} />}>
								The whole dump
							</Button>
						</p>
					</div>
				</section>

				<section className="about" id="about" aria-labelledby="about-head">
					<div className="container about__grid">
						<h2 id="about-head">About</h2>
						<div className="about__body">
							<p>
								I work with customer teams at Vercel on AI agents, software factories and Next.js e-commerce, from
								London.
							</p>
							<p className="about__more">
								<Button className="button" render={<Link href={href(palette, "/about")} />}>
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
