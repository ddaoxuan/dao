import { Button } from "@ui-sdk/react/button";
import Image from "next/image";
import Link from "next/link";

import { EmailButton } from "./_components/email-dialog";
import { JsonLd, Shell, TopBar } from "./_components/shell";
import { POSTS } from "./_data/posts";
import { PROFILE, SOCIAL } from "./_data/profile";
import { PROJECTS } from "./_data/projects";
import { WORK } from "./_data/work";
import portrait from "./_images/portrait.jpg";
import { SITE_URL, type SearchParams, href, paletteFrom } from "./_lib/site";

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

const PILLARS = [
	{
		id: "agents",
		title: "AI agents and software factories",
		lead: "With customer teams at Vercel, inside their own code and tools.",
		rows: [
			{
				title: "Software factories",
				line: "Pipelines where coding agents take well-specified work to a pull request that people review. I implement them for customers.",
			},
			{ title: "Agents", line: "Building AI agents together with customer teams." },
			{ title: "Practice", line: "Keeping up with agentic engineering: how teams write specs, test and review work that agents do." },
		],
		action: { label: "The work at Vercel", path: "/work/vercel" },
		read: { label: "Read: what a software factory is", path: "/blog/what-a-software-factory-is" },
	},
	{
		id: "commerce",
		title: "Next.js e-commerce",
		lead: "Storefronts that load fast and stay fresh, on Next.js and Vercel.",
		rows: [
			{ title: "Storefronts", line: "Next.js storefronts on commerce backends like Shopify, including the open-source enterprise-commerce." },
			{ title: "Performance", line: "Fast product and listing pages: Core Web Vitals, images and caching." },
			{ title: "Moving to Vercel", line: "Bringing storefronts onto Vercel and keeping large catalogues fresh with ISR." },
		],
		action: { label: "enterprise-commerce", path: "/projects/enterprise-commerce" },
		read: { label: "Read: caching a large catalogue with ISR", path: "/blog/caching-a-large-catalogue-with-isr" },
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
	const latest = POSTS.slice(0, 3);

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
						<p className="hero__tagline">{PROFILE.tagline}</p>
						<p className="hero__lead">{PROFILE.lead}</p>
						<ul className="hero__links">
							{SOCIAL.map((link) => (
								<li key={link.label}>
									<a href={link.href} target="_blank" rel="noopener noreferrer">
										{link.label}
									</a>
								</li>
							))}
							<li>
								<EmailButton label="Email" className="hero__email" />
							</li>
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
								<p className="pillar__lead">{pillar.lead}</p>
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

				<section className="work" id="work" aria-labelledby="work-head">
					<div className="container work__grid">
						<h2 id="work-head">Work</h2>
						<ol className="work__rows">
							{WORK.map((entry) => (
								<li key={entry.slug}>
									<Link className="work__row" href={href(palette, `/work/${entry.slug}`)}>
										<span className="work__role">
											{entry.role ?? <span className="fill">Role to come</span>}
											<span className="work__company">
												{entry.company ?? entry.title}
											</span>
										</span>
										<span className="work__years">
											{entry.current ? "Now" : (entry.period ?? <span className="fill">Dates to come</span>)}
										</span>
									</Link>
								</li>
							))}
						</ol>
					</div>
				</section>

				<section className="writing" id="writing" aria-labelledby="writing-head">
					<div className="container">
						<div className="writing__head">
							<h2 id="writing-head">Writing</h2>
							<p>Sample posts for now, while the first real ones are written.</p>
						</div>
						<ol className="posts">
							{latest.map((post) => (
								<li key={post.slug} className="post">
									<h3>
										<Link href={href(palette, `/blog/${post.slug}`)}>{post.title}</Link>
									</h3>
									<p>{post.summary}</p>
									<p className="post__meta">
										<time dateTime={post.date}>{dateFormat.format(new Date(post.date))}</time>
										<span className="post__sample">Sample</span>
									</p>
								</li>
							))}
						</ol>
						<p className="writing__more">
							<Button className="button button--quiet" render={<Link href={href(palette, "/blog")} />}>
								All writing
							</Button>
						</p>
					</div>
				</section>

				<section className="setup" id="setup" aria-labelledby="setup-head">
					<div className="container setup__grid">
						<div className="setup__slot" data-slot="desk" data-alt="A photo of the desk, from above or the side">
							<p>Desk photo to come</p>
						</div>
						<div className="setup__text">
							<h2 id="setup-head">Desk and tools</h2>
							<p>Neovim, tmux and zsh, and the rest of the setup.</p>
							<p>
								<Button className="button" render={<Link href={href(palette, "/uses")} />}>
									What I use
								</Button>
							</p>
						</div>
					</div>
				</section>

				<section className="about" id="about" aria-labelledby="about-head">
					<div className="container about__grid">
						<h2 id="about-head">About</h2>
						<div className="about__body">
							<p>
								I work with customer teams at Vercel on AI agents, software factories and Next.js e-commerce.
								Before Vercel I was a senior frontend developer at Virgin Experience Days.
							</p>
							<ul className="about__links">
								{SOCIAL.map((link) => (
									<li key={link.label}>
										<a href={link.href} target="_blank" rel="noopener noreferrer">
											{link.label}
										</a>
									</li>
								))}
								<li>
									<EmailButton label="Email" className="about__email" />
								</li>
							</ul>
						</div>
					</div>
				</section>
			</main>
		</Shell>
	);
}
