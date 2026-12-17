import { Button } from "@ui-sdk/react/button";
import Link from "next/link";

import { FrameBand, JsonLd, Shell } from "./_components/shell";
import { Hero, heroKeep, resolveHero } from "./_heroes";
import { Focus } from "./_focus/focus";
import { Built } from "./_built";
import { builtKeep, resolveBuilt } from "./_built/variants";
import { formatShortDate } from "./_article/format";
import { KIND_LABEL, feedOrder } from "./_data/dump";
import { PROFILE, SAME_AS } from "./_data/profile";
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
	knowsAbout: ["AI agents", "Software factories", "Agentic engineering", "Next.js", "E-commerce", "SEO", "Answer engine optimisation", "Web performance"],
	sameAs: SAME_AS,
};

export default async function ShowcasePage({ searchParams }: { searchParams: SearchParams }) {
	const view = await viewFrom(searchParams);
	const { hero: heroValue, built: builtValue } = await searchParams;
	const hero = resolveHero(heroValue);
	const built = resolveBuilt(builtValue);
	const latest = feedOrder().slice(0, 4);

	return (
		<Shell view={view} path="" keep={`${heroKeep(hero)}${builtKeep(built)}`} markdown={homeMarkdown()}>
			<JsonLd data={personLd} />

			<Hero variant={hero} palette={view.palette} />

			<main id="main">
				<FrameBand frame={view.frame} index="01" label="Focus" />
				<Focus view={view} />

				<FrameBand frame={view.frame} index="02" label="Projects" tone="night" />

				<section className="projects" id="projects" aria-labelledby="projects-head">
					<div className="container">
						<div className="projects__head">
							<h2 id="projects-head">{HOME_PAGE.builtTitle}</h2>
							<p>{HOME_PAGE.builtLead}</p>
						</div>
						<Built variant={built} view={view} />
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
