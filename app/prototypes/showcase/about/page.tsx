import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { JsonLd, PageBar, PageHead, Shell } from "../_components/shell";
import { entryName, entryPath, entryWhen } from "../_data/entries";
import { PROFILE, SOCIAL } from "../_data/profile";
import { WORK } from "../_data/work";
import portrait from "../_images/portrait.jpg";
import { BASE, SITE_URL, type SearchParams, absolute, href, paletteFrom } from "../_lib/site";

export const metadata: Metadata = {
	title: "About",
	description: "Forward Deployed Engineer at Vercel, based in London. AI agents, software factories, Next.js e-commerce.",
	alternates: { canonical: `${BASE}/about` },
	openGraph: { title: "About Dawid Daoxuan", url: `${BASE}/about`, type: "profile" },
};

export default async function AboutPage({ searchParams }: { searchParams: SearchParams }) {
	const palette = await paletteFrom(searchParams);
	const ld = {
		"@context": "https://schema.org",
		"@type": "ProfilePage",
		url: absolute("/about"),
		mainEntity: {
			"@type": "Person",
			name: PROFILE.name,
			jobTitle: PROFILE.role,
			worksFor: { "@type": "Organization", name: "Vercel", url: "https://vercel.com" },
			address: { "@type": "PostalAddress", addressLocality: "London", addressCountry: "GB" },
			url: SITE_URL,
			image: PROFILE.portrait,
			knowsAbout: ["AI agents", "Software factories", "Agentic engineering", "Next.js", "E-commerce", "Web performance"],
			sameAs: SOCIAL.map((link) => link.href),
		},
	};

	return (
		<Shell palette={palette} path="/about">
			<JsonLd data={ld} />
			<PageBar palette={palette} current="about" />
			<main id="main">
				<div className="about-page__head">
					<PageHead title="About">
						<div className="about-page__bio">
							<p>
								I’m a Forward Deployed Engineer at Vercel, based in London. I work with customer teams on AI agents,
								software factories and Next.js e-commerce.
							</p>
							<p>
								Before Vercel I was a senior frontend developer at Virgin Experience Days. On the side I run the website for
								my cousin’s restaurant, Smaki Azji, and contribute to Blazity’s open-source enterprise-commerce.
							</p>
						</div>
					</PageHead>
					<figure className="about-page__portrait">
						<Image src={portrait} alt="Dawid Daoxuan in a black roll-neck, in profile." sizes="240px" priority />
					</figure>
				</div>

				<div className="container lists">
					<section className="list-group" aria-labelledby="experience-head">
						<h2 id="experience-head" className="list-group__title">Experience</h2>
						<ol className="list">
							{WORK.map((entry) => (
								<li key={entry.slug}>
									<Link className="list-row list-row--compact" href={href(palette, entryPath(entry))}>
										<span className="list-row__when">{entryWhen(entry) ?? "Dates to come"}</span>
										<span className="list-row__main">
											<span className="list-row__title">{entryName(entry)}</span>
											{entry.company ? <span className="list-row__sub">{entry.company}</span> : null}
										</span>
									</Link>
								</li>
							))}
						</ol>
					</section>
					<section className="list-group" aria-labelledby="elsewhere-head">
						<h2 id="elsewhere-head" className="list-group__title">Elsewhere</h2>
						<ul className="list">
							{SOCIAL.map((link) => (
								<li key={link.label}>
									<a className="list-row list-row--compact" href={link.href} target="_blank" rel="noopener noreferrer">
										<span className="list-row__when">{link.label}</span>
										<span className="list-row__main">
											<span className="list-row__title">Dawid Daoxuan on {link.label}</span>
										</span>
									</a>
								</li>
							))}
						</ul>
					</section>
				</div>
			</main>
		</Shell>
	);
}
