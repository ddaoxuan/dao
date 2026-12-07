import { GeistSans } from "geist/font/sans";
import Image, { type StaticImageData } from "next/image";

import { resolvePalette } from "./palettes";

import commerceShot from "./_images/commerce.jpg";
import landShot from "./_images/land.jpg";
import placesShot from "./_images/places.jpg";
import portrait from "./_images/portrait.jpg";

const SITE = "https://www.daoxuan.dev";

const links = [
	{ label: "X", href: "https://go.daoxuan.dev/x" },
	{ label: "LinkedIn", href: "https://go.daoxuan.dev/linkedin" },
	{ label: "GitHub", href: "https://go.daoxuan.dev/github" },
];

type Project = {
	name: string;
	owner?: string;
	line: string;
	facts?: { term: string; detail: string }[];
	shot: StaticImageData;
	alt: string;
	live: { label: string; href: string };
	repo: string;
	tone: "paper" | "field" | "night";
};

const projects: Project[] = [
	{
		owner: "Blazity/",
		name: "enterprise-commerce",
		line: "A Next.js storefront with Shopify and Algolia.",
		facts: [
			{ term: "Stars", detail: "708" },
			{ term: "My commits", detail: "103, second largest contributor" },
		],
		shot: commerceShot,
		alt: "The enterprise-commerce demo storefront: a kayak hero, category menu and search.",
		live: { label: "Open the demo", href: "https://next-enterprise-commerce.vercel.app" },
		repo: "https://github.com/Blazity/enterprise-commerce",
		tone: "paper",
	},
	{
		name: "land-visualizer",
		line: "Plan a garden over a bird’s-eye view of your land.",
		shot: landShot,
		alt: "land-visualizer with a 100 by 60 metre plot holding a house, terrace, vegetable patch, orchard and greenhouse.",
		live: { label: "Open the app", href: "https://land-visualizer.vercel.app" },
		repo: "https://github.com/ddaoxuan/land-visualizer",
		tone: "field",
	},
	{
		name: "places-visited",
		line: "A globe of the countries we’ve been to, pinned and counted.",
		shot: placesShot,
		alt: "places-visited: a 3D globe turned to Europe with pins on the United Kingdom, Poland, Spain, Greece and Turkey.",
		live: { label: "Open the app", href: "https://places-visited-olive.vercel.app" },
		repo: "https://github.com/ddaoxuan/places-visited",
		tone: "night",
	},
];

const posts = [
	{
		title: "Fixing Core Web Vitals on product pages",
		date: "2026-03-12",
		summary: "Where the LCP on a product page goes, and the three changes that won it back.",
	},
	{
		title: "Caching a large catalogue with ISR",
		date: "2026-01-28",
		summary: "Revalidating tens of thousands of product pages without hammering the commerce API.",
	},
	{
		title: "Moving a storefront to Vercel",
		date: "2025-11-04",
		summary: "A migration checklist from the first preview deploy to the DNS switch.",
	},
];

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

const personLd = {
	"@context": "https://schema.org",
	"@type": "Person",
	name: "Dawid Daoxuan",
	jobTitle: "Forward Deployed Engineer",
	worksFor: { "@type": "Organization", name: "Vercel", url: "https://vercel.com" },
	address: { "@type": "PostalAddress", addressLocality: "London", addressCountry: "GB" },
	url: SITE,
	image: "https://github.com/ddaoxuan.png",
	sameAs: [
		"https://go.daoxuan.dev/x",
		"https://go.daoxuan.dev/linkedin",
		"https://go.daoxuan.dev/github",
	],
};

function External({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
	return (
		<a href={href} target="_blank" rel="noopener noreferrer" className={className}>
			{children}
		</a>
	);
}

export default async function ShowcasePage({
	searchParams,
}: {
	searchParams: Promise<{ palette?: string | string[] }>;
}) {
	const palette = resolvePalette((await searchParams).palette);

	return (
		<div className={`sc ${GeistSans.variable}`} data-theme={palette}>
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd).replace(/</g, "\\u003c") }}
			/>
			<a className="skip" href="#main">
				Skip to content
			</a>

			<header className="hero" id="top">
				<nav className="container nav" aria-label="Sections">
					<ul>
						<li><a href="#projects">Projects</a></li>
						<li><a href="#work">Work</a></li>
						<li><a href="#writing">Writing</a></li>
						<li><a href="#setup">Setup</a></li>
						<li><a href="#about">About</a></li>
					</ul>
				</nav>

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
							Forward Deployed Engineer at Vercel, based in London. I’ve spent 5+ years building
							e-commerce storefronts with Next.js.
						</p>
						<ul className="hero__links">
							{links.map((link) => (
								<li key={link.label}>
									<External href={link.href}>{link.label}</External>
								</li>
							))}
							<li>
								<span className="fill" data-fill="email" title="Email address to come">
									Email
								</span>
							</li>
						</ul>
					</div>
				</div>
			</header>

			<main id="main">
				<section className="projects" id="projects" aria-labelledby="projects-head">
					<div className="container">
						<div className="projects__head">
							<h2 id="projects-head">Open source and side projects</h2>
							<p>A storefront I help maintain, and two apps I built for home.</p>
						</div>
						<ol className="stack" style={{ "--n": projects.length } as React.CSSProperties}>
							{projects.map((project, i) => (
								<li
									key={project.name}
									className={`card card--${project.tone}`}
									style={{ "--i": i } as React.CSSProperties}
								>
									<article className="card__inner">
										<div className="card__text">
											<h3>
												{project.owner ? <span className="card__owner">{project.owner}</span> : null}
												{project.name}
											</h3>
											<p className="card__line">{project.line}</p>
											{project.facts ? (
												<dl className="card__facts">
													{project.facts.map((fact) => (
														<div key={fact.term}>
															<dt>{fact.term}</dt>
															<dd>{fact.detail}</dd>
														</div>
													))}
												</dl>
											) : null}
											<p className="card__actions">
												<External href={project.live.href} className="button">
													{project.live.label}
												</External>
												<External href={project.repo} className="textlink">
													Source on GitHub
												</External>
											</p>
										</div>
										<figure className="card__shot" data-kind="product">
											<Image
												src={project.shot}
												alt={project.alt}
												sizes="(max-width: 60rem) 92vw, 820px"
												placeholder="blur"
											/>
										</figure>
									</article>
								</li>
							))}
						</ol>
					</div>
				</section>

				<section className="work" id="work" aria-labelledby="work-head">
					<div className="container work__grid">
						<h2 id="work-head">Work</h2>
						<ol className="work__rows">
							<li>
								<span className="work__role fill" data-fill="role">Role, Company</span>
								<span className="work__years fill" data-fill="years">Years</span>
							</li>
							<li>
								<span className="work__role fill" data-fill="role">Role, Company</span>
								<span className="work__years fill" data-fill="years">Years</span>
							</li>
						</ol>
						<p className="work__note">Roles and dates to come.</p>
					</div>
				</section>

				<section className="writing" id="writing" aria-labelledby="writing-head">
					<div className="container">
						<div className="writing__head">
							<h2 id="writing-head">Writing</h2>
							<p>Sample entries, to be replaced by the first real posts.</p>
						</div>
						<ol className="posts">
							{posts.map((post) => (
								<li key={post.title} className="post">
									<h3>{post.title}</h3>
									<p>{post.summary}</p>
									<time dateTime={post.date}>{dateFormat.format(new Date(post.date))}</time>
								</li>
							))}
						</ol>
					</div>
				</section>

				<section className="setup" id="setup" aria-labelledby="setup-head">
					<div className="container setup__grid">
						<div className="setup__slot" data-slot="desk" data-alt="A photo of the desk, from above or the side">
							<p>Desk photo to come</p>
						</div>
						<div className="setup__text">
							<h2 id="setup-head">Desk and tools</h2>
							<p>A photo of the desk and the tools I use day to day, to come.</p>
						</div>
					</div>
				</section>

				<section className="about" id="about" aria-labelledby="about-head">
					<div className="container about__grid">
						<h2 id="about-head">About</h2>
						<div className="about__body">
							<p>
								I work with teams moving large Next.js storefronts onto Vercel and making them fast.
								Before Vercel I spent five years building those storefronts myself.
							</p>
							<ul className="about__links">
								{links.map((link) => (
									<li key={link.label}>
										<External href={link.href}>{link.label}</External>
									</li>
								))}
								<li>
									<span className="fill" data-fill="email" title="Email address to come">
										Email
									</span>
								</li>
							</ul>
						</div>
					</div>
				</section>
			</main>

			<footer className="footer">
				<div className="container footer__row">
					<p>Dawid Daoxuan, London</p>
					<a href="#top">Back to the top</a>
				</div>
			</footer>
		</div>
	);
}
