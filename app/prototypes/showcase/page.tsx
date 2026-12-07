import { Button } from "@ui-sdk/react/button";
import Image from "next/image";
import Link from "next/link";

import { JsonLd, Shell, TopBar } from "./_components/shell";
import { formatShortDate } from "./_article/format";
import { DUMP, KIND_LABEL } from "./_data/dump";
import { PROFILE, SOCIAL } from "./_data/profile";
import { PROJECTS } from "./_data/projects";
import portrait from "./_images/portrait.jpg";
import { SITE_URL, type SearchParams, href, paletteFrom } from "./_lib/site";

const PILLARS = [
	{
		id: "agents",
		title: "AI agents and software factories",
		rows: [
			{ title: "Software factories", line: "Agents that take a spec to a reviewed pull request." },
			{ title: "Agents", line: "Built with customer teams, in their own code." },
			{ title: "Practice", line: "How teams spec, test and review agent work." },
		],
		action: { label: "The work at Vercel", path: "/projects/vercel" },
		read: { label: "Read: what a software factory is", path: "/dump/what-a-software-factory-is" },
	},
	{
		id: "commerce",
		title: "Next.js e-commerce",
		rows: [
			{ title: "Storefronts", line: "Next.js on Shopify and other commerce backends." },
			{ title: "Performance", line: "Core Web Vitals on product and listing pages." },
			{ title: "Moving to Vercel", line: "Migrations, and ISR for large catalogues." },
		],
		action: { label: "enterprise-commerce", path: "/projects/enterprise-commerce" },
		read: { label: "Read: caching a catalogue with ISR", path: "/dump/caching-a-large-catalogue-with-isr" },
	},
];

/** Keeps hyphenated words like "e-commerce" from breaking at the hyphen in display heads. */
function keepHyphenated(text: string) {
	return text.split(" ").map((word, i) => (
		<span key={`${word}-${i}`}>
			{i > 0 ? " " : null}
			{word.includes("-") ? <span className="nowrap">{word}</span> : word}
		</span>
	));
}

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
	sameAs: SOCIAL.map((link) => link.href),
};

export default async function ShowcasePage({ searchParams }: { searchParams: SearchParams }) {
	const palette = await paletteFrom(searchParams);
	const latest = DUMP.slice(0, 4);

	return (
		<Shell palette={palette} path="">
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
						<ul className="hero__links">
							{SOCIAL.map((link) => (
								<li key={link.label}>
									<a href={link.href} target="_blank" rel="noopener noreferrer">
										{link.label}
									</a>
								</li>
							))}
						</ul>
					</div>
				</div>
			</header>

			<main id="main">
				<section className="pillars" id="focus" aria-label="What I work on">
					<div className="container pillars__grid">
						{PILLARS.map((pillar) => (
							<article key={pillar.id} className="pillar" aria-labelledby={`${pillar.id}-head`}>
								<h2 id={`${pillar.id}-head`}>{keepHyphenated(pillar.title)}</h2>
								<ol className="pillar__rows">
									{pillar.rows.map((row) => (
										<li key={row.title}>
											<h3>{row.title}</h3>
											<p>{row.line}</p>
										</li>
									))}
								</ol>
								<p className="pillar__actions">
									<Button className="button" render={<Link href={href(palette, pillar.action.path)} />}>
										{pillar.action.label}
									</Button>
									<Link className="textlink" href={href(palette, pillar.read.path)}>
										{pillar.read.label}
									</Link>
								</p>
							</article>
						))}
					</div>
				</section>

				<section className="projects" id="projects" aria-labelledby="projects-head">
					<div className="container">
						<div className="projects__head">
							<h2 id="projects-head">Things I’ve built</h2>
							<p>A restaurant site I run, a storefront I help maintain, and two apps for home.</p>
						</div>
						<ol className="stack" style={{ "--n": PROJECTS.length } as React.CSSProperties}>
							{PROJECTS.map((project, i) => {
								const shot = project.shots.find((s) => s.kind === "desktop") ?? project.shots[0];
								const live = project.links[0];
								return (
									<li
										key={project.slug}
										className={`card card--${project.tone}`}
										style={{ "--i": i } as React.CSSProperties}
									>
										<article className="card__inner">
											<div className="card__text">
												<h3>
													{project.owner ? <span className="card__owner">{project.owner}</span> : null}
													{project.title}
												</h3>
												<p className="card__line">{project.summary}</p>
												{project.facts.length > 0 ? (
													<dl className="card__facts">
														{project.facts.slice(0, 2).map((fact) => (
															<div key={fact.term}>
																<dt>{fact.term}</dt>
																<dd>{fact.detail}</dd>
															</div>
														))}
													</dl>
												) : null}
												<p className="card__actions">
													<Button
														className="button"
														render={<Link href={href(palette, `/projects/${project.slug}`)} />}
													>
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
													<Image
														src={shot.src}
														alt={shot.alt}
														sizes="(max-width: 60rem) 92vw, 760px"
														placeholder="blur"
													/>
												</figure>
											) : null}
										</article>
									</li>
								);
							})}
						</ol>
					</div>
				</section>

				<section className="latest" id="dump" aria-labelledby="dump-head">
					<div className="container">
						<div className="latest__head">
							<h2 id="dump-head">From the dump</h2>
							<p>Short notes, things I learned, links and snippets. Samples for now.</p>
						</div>
						<ol className="list">
							{latest.map((entry) => (
								<li key={entry.slug}>
									<Link
										className="list-row list-row--compact"
										href={href(palette, entry.permalink ? `/dump/${entry.slug}` : `/dump#${entry.slug}`)}
									>
										<span className="list-row__when">
											<time dateTime={entry.date}>{formatShortDate(entry.date)}</time>
										</span>
										<span className="list-row__main">
											<span className="list-row__title">{entry.title}</span>
											<span className="list-row__sub">{KIND_LABEL[entry.kind]}</span>
										</span>
									</Link>
								</li>
							))}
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
							<ul className="about__links">
								{SOCIAL.map((link) => (
									<li key={link.label}>
										<a href={link.href} target="_blank" rel="noopener noreferrer">
											{link.label}
										</a>
									</li>
								))}
							</ul>
						</div>
					</div>
				</section>
			</main>
		</Shell>
	);
}
