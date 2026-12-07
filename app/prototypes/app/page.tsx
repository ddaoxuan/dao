import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import { GitCommitHorizontal, Github, Globe, Star } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";

import { linkIcons } from "./_components/icons";
import { Shell } from "./_components/shell";
import {
	BASE_PATH,
	SITE_URL,
	links,
	openSource,
	posts,
	profile,
	projects,
	work,
} from "./_data/site";
import commerceShot from "./_images/enterprise-commerce.jpg";
import landShot from "./_images/land-visualizer.jpg";
import portrait from "./_images/portrait.jpg";
import placesShot from "./_images/places-visited.jpg";
import "./app.css";

const title = `${profile.name}, ${profile.role} at ${profile.employer}`;
const description = `${profile.role} at ${profile.employer}, based in ${profile.city}. 5+ years building e-commerce storefronts with Next.js.`;

export const metadata: Metadata = {
	title,
	description,
	alternates: { canonical: `${SITE_URL}${BASE_PATH}` },
	// Prototype guard: keep this route out of search until it is promoted.
	robots: { index: false, follow: true },
	openGraph: {
		title,
		description,
		url: `${SITE_URL}${BASE_PATH}`,
		siteName: profile.name,
		type: "profile",
		images: [
			{
				url: commerceShot.src,
				width: commerceShot.width,
				height: commerceShot.height,
				alt: "The enterprise-commerce storefront demo",
			},
		],
	},
	twitter: {
		card: "summary_large_image",
		title,
		description,
		images: [commerceShot.src],
	},
};

const shots = { "land-visualizer": landShot, "places-visited": placesShot } as const;

const pinned = [
	{ name: "enterprise-commerce", meta: `${openSource.stars} stars`, href: "#open-source", image: commerceShot },
	{ name: "land-visualizer", meta: "Side project", href: "#projects", image: landShot },
	{ name: "places-visited", meta: "Side project", href: "#projects", image: placesShot },
];

const dateFormat = new Intl.DateTimeFormat("en-GB", {
	day: "numeric",
	month: "short",
	year: "numeric",
	timeZone: "UTC",
});

function personSchema() {
	return {
		"@context": "https://schema.org",
		"@type": "Person",
		name: profile.name,
		jobTitle: profile.role,
		worksFor: { "@type": "Organization", name: profile.employer },
		homeLocation: { "@type": "Place", name: profile.city },
		image: `${SITE_URL}${portrait.src}`,
		url: `${SITE_URL}${BASE_PATH}`,
		sameAs: links.filter((l) => l.href).map((l) => l.href),
	};
}

function SectionHead({
	id,
	title,
	meta,
}: {
	id: string;
	title: string;
	meta?: React.ReactNode;
}) {
	return (
		<div className="view__head">
			<h2 id={`${id}-title`}>{title}</h2>
			{meta ? <p className="view__meta">{meta}</p> : null}
		</div>
	);
}

function ExtLink({
	href,
	children,
	className = "btn",
}: {
	href: string;
	children: React.ReactNode;
	className?: string;
}) {
	return (
		<a className={className} href={href} target="_blank" rel="noopener noreferrer">
			{children}
		</a>
	);
}

export default function AppVariantPage() {
	return (
		// The inline script marks the shell before first paint, so the phone menu
		// starts closed without a flash; without script the sections stay in the flow.
		<div className={`ax ${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
			<script
				// eslint-disable-next-line react/no-danger
				dangerouslySetInnerHTML={{
					__html: "document.currentScript.parentElement.setAttribute('data-js','')",
				}}
			/>
			<script
				type="application/ld+json"
				// JSON-LD is static data from this file.
				dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema()) }}
			/>
			<Shell>
				<main className="content">
					{/* Overview: the profile header */}
					<section id="overview" tabIndex={-1} aria-labelledby="overview-title" className="view">
						<div className="profile">
							<div className="profile__portrait">
								<Image
									src={portrait}
									alt={`Portrait of ${profile.name}`}
									width={168}
									height={168}
									priority
									sizes="168px"
								/>
							</div>
							<div className="profile__body">
								<h1 id="overview-title">{profile.name}</h1>
								<p className="profile__line">{profile.line}</p>
								<ul className="profile__links" aria-label="Links">
									{links.map((l) => {
										const Icon = linkIcons[l.kind];
										return (
											<li key={l.kind}>
												{l.href ? (
													<ExtLink href={l.href}>
														<Icon size={16} aria-hidden="true" />
														{l.label}
													</ExtLink>
												) : (
													<span className="btn is-pending" title="Email address to come">
														<Icon size={16} aria-hidden="true" />
														Email to come
													</span>
												)}
											</li>
										);
									})}
								</ul>
							</div>
							<dl className="props" aria-label="Details">
								<div>
									<dt>Role</dt>
									<dd>{profile.role}</dd>
								</div>
								<div>
									<dt>Company</dt>
									<dd>{profile.employer}</dd>
								</div>
								<div>
									<dt>Based in</dt>
									<dd>{profile.city}</dd>
								</div>
								<div>
									<dt>Works on</dt>
									<dd>Next.js storefronts</dd>
								</div>
							</dl>
						</div>
						<div className="pinned">
							<h2 className="pinned__title">Pinned</h2>
							<ul className="pinned__grid">
								{pinned.map((pin) => (
									<li key={pin.name}>
										<a className="pin" href={pin.href}>
											<span className="shot pin__shot">
												<Image src={pin.image} alt="" sizes="(min-width: 75rem) 340px, (min-width: 40rem) 30vw, 100vw" />
											</span>
											<span className="pin__bar">
												<span className="pin__name mono">{pin.name}</span>
												<span className="pin__meta">{pin.meta}</span>
											</span>
										</a>
									</li>
								))}
							</ul>
						</div>
					</section>

					{/* Work */}
					<section id="work" tabIndex={-1} aria-labelledby="work-title" className="view">
						<SectionHead id="work" title="Work" meta="Earlier roles to come" />
						<div className="panel">
							<table className="table">
								<thead>
									<tr>
										<th scope="col">Role</th>
										<th scope="col">Company</th>
										<th scope="col" className="num">
											Years
										</th>
									</tr>
								</thead>
								<tbody>
									<tr>
										<th scope="row">{profile.role}</th>
										<td>{profile.employer}</td>
										<td className="num">Now</td>
									</tr>
									{work.map((w, i) => (
										<tr key={i} className="is-pending">
											<th scope="row">
												<span className="fill">{w.role}</span>
											</th>
											<td>
												<span className="fill">{w.company}</span>
											</td>
											<td className="num">
												<span className="fill">{w.years}</span>
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					</section>

					{/* Open source */}
					<section id="open-source" tabIndex={-1} aria-labelledby="open-source-title" className="view">
						<SectionHead
							id="open-source"
							title="Open source"
							meta="Second-largest contributor"
						/>
						<article className="panel repo" aria-label={openSource.repo}>
							<header className="panel__bar">
								<p className="repo__name">
									<Github size={16} aria-hidden="true" />
									<span className="mono">{openSource.repo}</span>
								</p>
								<div className="panel__actions">
									<ExtLink href={openSource.repoUrl} className="btn btn--sm">
										<Github size={16} aria-hidden="true" />
										Repository
									</ExtLink>
									<ExtLink href={openSource.demoUrl} className="btn btn--sm btn--primary">
										<Globe size={16} aria-hidden="true" />
										Live demo
									</ExtLink>
								</div>
							</header>
							<div className="repo__body">
								<figure className="shot repo__shot" data-slot="enterprise-commerce" data-kind="product">
									<Image
										src={commerceShot}
										alt="The enterprise-commerce demo storefront: a home page with category navigation, search and a featured product."
										sizes="(min-width: 75rem) 760px, (min-width: 60rem) 60vw, 100vw"
									/>
								</figure>
								<div className="repo__side">
									<p className="repo__summary">{openSource.summary}</p>
									<dl className="stats">
										<div>
											<dt>
												<Star size={16} aria-hidden="true" />
												Stars
											</dt>
											<dd className="num">{openSource.stars}</dd>
										</div>
										<div>
											<dt>
												<GitCommitHorizontal size={16} aria-hidden="true" />
												My commits
											</dt>
											<dd className="num">{openSource.commits}</dd>
										</div>
									</dl>
									<dl className="props props--tight">
										<div>
											<dt>Contributor rank</dt>
											<dd>{openSource.rank} by commits</dd>
										</div>
										<div>
											<dt>Stack</dt>
											<dd>
												<ul className="tags" aria-label="Stack">
													{openSource.stack.map((s) => (
														<li key={s}>{s}</li>
													))}
												</ul>
											</dd>
										</div>
									</dl>
								</div>
							</div>
						</article>
					</section>

					{/* Projects */}
					<section id="projects" tabIndex={-1} aria-labelledby="projects-title" className="view">
						<SectionHead id="projects" title="Projects" meta="Side projects, both live" />
						<div className="projects">
							{projects.map((p) => (
								<article key={p.slug} className="panel project" aria-labelledby={`${p.slug}-name`}>
									<header className="panel__bar">
										<h3 id={`${p.slug}-name`} className="mono">
											{p.name}
										</h3>
										<p className="panel__host mono trunc">{p.host}</p>
									</header>
									<figure className="shot project__shot" data-slot={p.slug} data-kind="product">
										<Image
											src={shots[p.slug]}
											alt={
												p.slug === "land-visualizer"
													? "land-visualizer with a 100 by 100 metre plot laid out with a house, a vegetable bed, an orchard and a greenhouse."
													: "places-visited showing a globe with pins over the United Kingdom, Spain and central Europe."
											}
											sizes="(min-width: 75rem) 540px, (min-width: 60rem) 40vw, 100vw"
										/>
									</figure>
									<footer className="project__foot">
										<p>{p.summary}</p>
										<div className="panel__actions">
											<ExtLink href={p.repo} className="btn btn--sm">
												<Github size={16} aria-hidden="true" />
												Source
											</ExtLink>
											<ExtLink href={p.url} className="btn btn--sm">
												<Globe size={16} aria-hidden="true" />
												Open app
											</ExtLink>
										</div>
									</footer>
								</article>
							))}
						</div>
					</section>

					{/* Writing */}
					<section id="writing" tabIndex={-1} aria-labelledby="writing-title" className="view">
						<SectionHead id="writing" title="Writing" meta="Sample entries, posts to come" />
						<div className="panel">
							<table className="table table--posts">
								<thead>
									<tr>
										<th scope="col">Title</th>
										<th scope="col" className="col-summary">
											Summary
										</th>
										<th scope="col" className="num">
											Date
										</th>
									</tr>
								</thead>
								<tbody>
									{posts.map((post) => (
										<tr key={post.title}>
											<th scope="row">
												{post.title}
												<span className="tag">Sample</span>
											</th>
											<td className="col-summary">{post.summary}</td>
											<td className="num mono">
												<time dateTime={post.date}>{dateFormat.format(new Date(post.date))}</time>
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					</section>

					{/* Setup */}
					<section id="setup" tabIndex={-1} aria-labelledby="setup-title" className="view">
						<SectionHead id="setup" title="Setup" meta="Desk photo and tools to come" />
						<div className="panel setup">
							<figure
								className="shot setup__slot"
								data-slot="desk"
								data-alt="The owner's desk and setup, landscape 16:10"
							>
								<figcaption>Desk photo to come</figcaption>
							</figure>
							<dl className="props setup__list">
								<div>
									<dt>Editor</dt>
									<dd>
										<span className="fill">To come</span>
									</dd>
								</div>
								<div>
									<dt>Terminal</dt>
									<dd>
										<span className="fill">To come</span>
									</dd>
								</div>
								<div>
									<dt>Machine</dt>
									<dd>
										<span className="fill">To come</span>
									</dd>
								</div>
								<div>
									<dt>Desk</dt>
									<dd>
										<span className="fill">To come</span>
									</dd>
								</div>
							</dl>
						</div>
					</section>

					{/* About */}
					<section id="about" tabIndex={-1} aria-labelledby="about-title" className="view">
						<SectionHead id="about" title="About" />
						<div className="panel about">
							<p>
								I live in {profile.city} and work as a {profile.role} at {profile.employer}. Before
								that I spent five years building e-commerce storefronts with Next.js.
							</p>
							<p>
								Most of what I write here is about making those storefronts fast and easy to run.
							</p>
						</div>
					</section>

					<footer className="statusbar">
						<p>
							{profile.name}, {profile.city}
						</p>
						<p>
							Press <kbd>⌘&nbsp;K</kbd> to jump anywhere
						</p>
					</footer>
				</main>
			</Shell>
		</div>
	);
}
