import type { Metadata } from "next";
import Image, { type StaticImageData } from "next/image";

import { JsonLd } from "./_components/json-ld";
import { ModeToggle } from "./_components/mode-toggle";
import enterpriseShot from "./_images/enterprise-commerce.webp";
import landShot from "./_images/land-visualizer.webp";
import placesShot from "./_images/places-visited.webp";
import portrait from "./_images/portrait.webp";

const SITE = "https://www.daoxuan.dev";
const PATH = "/prototypes/bento";
const NAME = "Dawid Daoxuan";
const TITLE = `${NAME}, Forward Deployed Engineer at Vercel`;
const DESCRIPTION =
	"Forward Deployed Engineer at Vercel, based in London. 5+ years building e-commerce storefronts with Next.js.";

export const metadata: Metadata = {
	metadataBase: new URL(SITE),
	title: TITLE,
	description: DESCRIPTION,
	alternates: { canonical: PATH },
	robots: { index: false, follow: false },
	openGraph: {
		title: TITLE,
		description: DESCRIPTION,
		url: PATH,
		siteName: NAME,
		type: "profile",
	},
	twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

const links = [
	{ label: "X", href: "https://go.daoxuan.dev/x" },
	{ label: "LinkedIn", href: "https://go.daoxuan.dev/linkedin" },
	{ label: "GitHub", href: "https://go.daoxuan.dev/github" },
];

const projects: {
	id: string;
	name: string;
	line: string;
	live: string;
	repo: string;
	image: StaticImageData;
	alt: string;
	position: string;
}[] = [
	{
		id: "land",
		name: "land-visualizer",
		line: "Plan a garden over a bird’s-eye view of your land.",
		live: "https://land-visualizer.vercel.app",
		repo: "https://github.com/ddaoxuan/land-visualizer",
		image: landShot,
		alt: "land-visualizer showing a 100 by 70 metre plot with a house, terrace, vegetable patch, greenhouse, lawn, beds, orchard and pond laid out to scale.",
		position: "50% 40%",
	},
	{
		id: "places",
		name: "places-visited",
		line: "A globe pinning the countries we’ve visited together.",
		live: "https://places-visited-olive.vercel.app",
		repo: "https://github.com/ddaoxuan/places-visited",
		image: placesShot,
		alt: "places-visited: a 3D globe turned to Europe, with pins on the United Kingdom, Poland, the Czech Republic, Greece, Turkey and Spain.",
		position: "50% 50%",
	},
];

const posts = [
	{
		title: "Fixing Core Web Vitals on product pages",
		date: "2026-11",
		label: "Nov 2026",
		summary: "Where LCP and INP go wrong on a product page, and the fixes that held.",
	},
	{
		title: "Caching a large catalogue with ISR",
		date: "2026-09",
		label: "Sep 2026",
		summary: "Keeping thousands of product pages fresh without rebuilding the site.",
	},
	{
		title: "Moving a storefront to Vercel",
		date: "2026-06",
		label: "Jun 2026",
		summary: "What a storefront migration involves, from the first preview to the DNS switch.",
	},
];

const person = {
	"@context": "https://schema.org",
	"@type": "Person",
	name: NAME,
	jobTitle: "Forward Deployed Engineer",
	worksFor: { "@type": "Organization", name: "Vercel", url: "https://vercel.com" },
	address: { "@type": "PostalAddress", addressLocality: "London", addressCountry: "GB" },
	url: `${SITE}${PATH}`,
	image: `${SITE}${portrait.src}`,
	sameAs: links.map((l) => l.href),
};

function Ext({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
	return (
		<a href={href} className={className} target="_blank" rel="noopener noreferrer">
			{children}
		</a>
	);
}

export default function BentoPage() {
	return (
		<>
			<JsonLd data={person} />
			<a className="skip" href="#main">
				Skip to content
			</a>

			<header className="bar">
				<div className="wrap bar__inner">
					<a className="bar__mark" href={PATH} aria-label={`${NAME}, home`}>
						daoxuan.dev
					</a>
					<nav aria-label="Sections" className="bar__nav">
						<a href="#projects">Projects</a>
						<a href="#writing">Writing</a>
						<ModeToggle />
					</nav>
				</div>
			</header>

			<main id="main" className="wrap">
				<div className="grid">
					<section className="tile tile--name" aria-labelledby="name">
						<h1 id="name" className="name">
							<span>Dawid</span> <span>Daoxuan</span>
						</h1>
						<div className="name__foot">
							<p className="lead">
								Forward Deployed Engineer at Vercel, based in London. I’ve spent 5+ years
								building e-commerce storefronts with Next.js.
							</p>
							<ul className="links" aria-label="Elsewhere">
								{links.map((l) => (
									<li key={l.label}>
										<Ext href={l.href} className="pill">
											{l.label}
										</Ext>
									</li>
								))}
								<li>
									<span className="pill pill--fill" data-fill="email">
										Email to come
									</span>
								</li>
							</ul>
						</div>
					</section>

					<figure className="tile tile--portrait">
						<Image
							src={portrait}
							alt="Dawid Daoxuan in a black roll-neck, in profile against a planted wall."
							fill
							priority
							placeholder="blur"
							sizes="(min-width: 64rem) 40vw, (min-width: 44rem) 50vw, 100vw"
							className="tile__img"
							style={{ objectPosition: "40% 30%" }}
						/>
					</figure>

					<article className="tile tile--media tile--link tile--oss" id="projects" aria-labelledby="oss">
						<div className="tile__media">
							<Image
								src={enterpriseShot}
								alt="The enterprise-commerce demo storefront: a product hero for an inflatable whitewater kayak under a category menu."
								fill
								placeholder="blur"
								sizes="(min-width: 64rem) 62vw, 100vw"
								className="tile__img"
								style={{ objectPosition: "50% 30%" }}
							/>
						</div>
						<div className="plate">
							<h2 id="oss" className="plate__title">
								<Ext href="https://next-enterprise-commerce.vercel.app" className="tile__link">
									Blazity/enterprise-commerce
								</Ext>
							</h2>
							<p>A Next.js storefront with Shopify and Algolia. 708 stars; I’m its second-largest contributor, with 103 commits.</p>
							<p className="plate__more">
								<Ext href="https://github.com/Blazity/enterprise-commerce" className="plate__repo">
									Repository on GitHub
								</Ext>
							</p>
						</div>
					</article>

					{projects.map((p) => (
						<article
							key={p.id}
							className={`tile tile--media tile--link tile--${p.id}`}
							aria-labelledby={`p-${p.id}`}
						>
							<div className="tile__media">
								<Image
									src={p.image}
									alt={p.alt}
									fill
									placeholder="blur"
									sizes="(min-width: 64rem) 31vw, (min-width: 44rem) 50vw, 100vw"
									className="tile__img"
									style={{ objectPosition: p.position }}
								/>
							</div>
							<div className="plate plate--small">
								<h3 id={`p-${p.id}`} className="plate__title">
									<Ext href={p.live} className="tile__link">
										{p.name}
									</Ext>
								</h3>
								<p>{p.line}</p>
								<p className="plate__more">
									<Ext href={p.repo} className="plate__repo">
										Repository
									</Ext>
								</p>
							</div>
						</article>
					))}

					<section className="tile tile--work" aria-labelledby="work">
						<h2 id="work" className="tile__head">
							Work
						</h2>
						<ol className="work">
							{[1, 2].map((n) => (
								<li key={n}>
									<span className="fill" data-fill={`work-${n}`}>
										Role, Company
									</span>
									<span className="fill fill--short" data-fill={`years-${n}`}>
										Years
									</span>
								</li>
							))}
						</ol>
					</section>

					<section className="tile tile--setup" aria-labelledby="setup">
						<div className="setup__text">
							<h2 id="setup" className="tile__head">
								Setup
							</h2>
							<p>Desk photo and tools to come.</p>
						</div>
						<div className="setup__slot" data-slot="setup" data-alt="Dawid’s desk from above, with the keyboard and screens he works on" />
					</section>

					<section className="tile tile--about" aria-labelledby="about">
						<h2 id="about" className="tile__head">
							About
						</h2>
						<p className="about__text">
							I live in London and help teams ship their storefronts on Vercel. Outside work I build
							small tools for things at home, like the two above.
						</p>
					</section>
				</div>

				<section className="writing" id="writing" aria-labelledby="writing-head">
					<div className="writing__head">
						<h2 id="writing-head">Writing</h2>
						<p>Sample posts for now; the real ones are being written.</p>
					</div>
					<ol className="posts">
						{posts.map((post) => (
							<li key={post.title} className="post">
								<time dateTime={post.date}>{post.label}</time>
								<h3>{post.title}</h3>
								<p>{post.summary}</p>
							</li>
						))}
					</ol>
				</section>
			</main>

			<footer className="foot wrap">
				<p>{NAME}, London</p>
				<ul aria-label="Elsewhere">
					{links.map((l) => (
						<li key={l.label}>
							<Ext href={l.href}>{l.label}</Ext>
						</li>
					))}
				</ul>
			</footer>
		</>
	);
}
