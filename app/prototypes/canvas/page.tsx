import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import type { Metadata } from "next";
import Image from "next/image";

import { Board } from "./_board";
import {
	BASE_PATH,
	SITE_URL,
	about,
	openSource,
	posts,
	profile,
	projects,
	socials,
	work,
	type Shot,
} from "./_data";
import "./canvas.css";

const title = profile.name;
const description = profile.intro;

export const metadata: Metadata = {
	title,
	description,
	// Prototype: keep it out of search until a design is promoted to the root.
	robots: { index: false, follow: false },
	alternates: { canonical: BASE_PATH },
	openGraph: {
		title,
		description,
		url: BASE_PATH,
		siteName: profile.name,
		type: "profile",
	},
	twitter: { card: "summary_large_image", title, description },
};

const personLd = {
	"@context": "https://schema.org",
	"@type": "Person",
	name: profile.name,
	jobTitle: profile.role,
	worksFor: { "@type": "Organization", name: profile.employer, url: "https://vercel.com" },
	homeLocation: { "@type": "Place", name: `${profile.city}, United Kingdom` },
	url: `${SITE_URL}${BASE_PATH}`,
	image: "https://github.com/ddaoxuan.png",
	sameAs: socials.map((s) => s.href),
};

function ShotRow({ shot }: { shot: Shot }) {
	return (
		<article className="cv-row cv-row--shot" id={`list-${shot.id}`}>
			<a className="cv-thumb" href={shot.href} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden="true">
				<Image src={shot.image} alt="" sizes="(min-width: 60rem) 22rem, 100vw" />
			</a>
			<div className="cv-row__text">
				<h3>
					<a href={shot.href} target="_blank" rel="noopener noreferrer">
						{shot.title}
					</a>
				</h3>
				<p>{shot.line}</p>
				{shot.facts ? (
					<ul className="cv-facts">
						{shot.facts.map((f) => (
							<li key={f} className="cv-figure">
								{f}
							</li>
						))}
					</ul>
				) : null}
				<p className="cv-row__links">
					<a href={shot.href} target="_blank" rel="noopener noreferrer">
						Open the {shot.facts ? "demo" : "app"}
					</a>
					<a href={shot.repo} target="_blank" rel="noopener noreferrer">
						Source on GitHub
					</a>
				</p>
			</div>
		</article>
	);
}

export default function CanvasPage() {
	return (
		<div className={`cv ${GeistSans.variable} ${GeistMono.variable}`} id="top">
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }}
			/>
			<a className="cv-skip" href="#list">
				Skip to the list
			</a>
			<header className="cv-top">
				<a href="#top" className="cv-wordmark" aria-label={`${profile.name}, back to the desk`}>
					daoxuan.dev
				</a>
				<a href="#list" className="cv-toplink">
					Read it as a list
				</a>
			</header>

			<main>
				<Board />

				<div className="cv-list" id="list">
					<section className="cv-group" id="work" aria-labelledby="h-work">
						<h2 id="h-work">Work</h2>
						<ol className="cv-rows">
							{work.map((w) => (
								<li key={w.id} className="cv-row cv-row--quiet">
									<span>{w.label}</span>
									<span className="cv-muted">To come</span>
								</li>
							))}
						</ol>
					</section>

					<section className="cv-group" id="open-source" aria-labelledby="h-oss">
						<h2 id="h-oss">Open source</h2>
						<div className="cv-rows">
							<ShotRow shot={openSource} />
						</div>
					</section>

					<section className="cv-group" id="projects" aria-labelledby="h-projects">
						<h2 id="h-projects">Projects</h2>
						<div className="cv-rows">
							{projects.map((p) => (
								<ShotRow key={p.id} shot={p} />
							))}
						</div>
					</section>

					<section className="cv-group" id="writing" aria-labelledby="h-writing">
						<h2 id="h-writing">Writing</h2>
						<ol className="cv-rows">
							{posts.map((post) => (
								<li key={post.id} className="cv-row cv-row--post" id={post.id}>
									<time className="cv-figure" dateTime={post.dateTime}>
										{post.date}
									</time>
									<div>
										<h3>{post.title}</h3>
										<p>{post.summary}</p>
									</div>
									<span className="cv-muted">Sample</span>
								</li>
							))}
						</ol>
					</section>

					<section className="cv-group" id="setup" aria-labelledby="h-setup">
						<h2 id="h-setup">Setup</h2>
						<div className="cv-rows">
							<figure className="cv-setup">
								<div
									className="cv-slot cv-setup__slot"
									data-slot="setup-wide"
									data-alt="The desk from above: laptop, keyboard, monitor and the tools in daily use"
								>
									<span className="cv-slot__note">Desk photo and tools to come</span>
								</div>
							</figure>
						</div>
					</section>

					<section className="cv-group" id="about" aria-labelledby="h-about">
						<h2 id="h-about">About</h2>
						<div className="cv-rows cv-about">
							{about.map((line) => (
								<p key={line}>{line}</p>
							))}
						</div>
					</section>
				</div>
			</main>

			<footer className="cv-foot">
				<p>
					{profile.name}, {profile.city}
				</p>
				<ul>
					{socials.map((s) => (
						<li key={s.label}>
							<a href={s.href} target="_blank" rel="noopener noreferrer">
								{s.label}
							</a>
						</li>
					))}
					<li>
						<a href="#top">Back to the desk</a>
					</li>
				</ul>
			</footer>
		</div>
	);
}
