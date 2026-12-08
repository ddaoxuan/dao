import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { Mark } from "../_components/mark";
import { JsonLd, PageBar, PageHead, Shell } from "../_components/shell";
import { entryName, entryPath, entryWhen } from "../_data/entries";
import { PROFILE, SAME_AS } from "../_data/profile";
import { WORK } from "../_data/work";
import portrait from "../_images/portrait.jpg";
import { BASE, SITE_URL, type SearchParams, absolute, href, viewFrom } from "../_lib/site";
import { aboutMarkdown } from "../_lib/markdown";
import { ABOUT_PAGE } from "../_data/pages";

export const metadata: Metadata = {
	title: "About",
	description: "Forward Deployed Engineer at Vercel, based in London. AI agents, software factories, Next.js e-commerce.",
	alternates: { canonical: `${BASE}/about` },
	openGraph: { title: "About Dawid Dao Xuan", url: `${BASE}/about`, type: "profile" },
};

export default async function AboutPage({ searchParams }: { searchParams: SearchParams }) {
	const view = await viewFrom(searchParams);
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
			sameAs: SAME_AS,
		},
	};

	return (
		<Shell view={view} path="/about" markdown={aboutMarkdown()}>
			<JsonLd data={ld} />
			<PageBar palette={view.palette} current="about" />
			<main id="main">
				<div className="about-page__head">
					<PageHead title={ABOUT_PAGE.title}>
						<div className="about-page__bio">
							{ABOUT_PAGE.bio.map((line) => (
								<p key={line}>{line}</p>
							))}
						</div>
					</PageHead>
					<figure className="about-page__portrait">
						<Image src={portrait} alt="Dawid Dao Xuan in a black roll-neck, in profile." sizes="240px" priority />
					</figure>
				</div>

				<div className="container lists">
					<section className="list-group" aria-labelledby="experience-head">
						<h2 id="experience-head" className="list-group__title">Experience</h2>
						<ol className="list">
							{WORK.map((entry) => (
								<li key={entry.slug}>
									<Link className="list-row list-row--compact list-row--marked" href={href(view, entryPath(entry))}>
										<span className="list-row__when">{entryWhen(entry) ?? "Dates to come"}</span>
										<Mark slug={entry.slug} />
										<span className="list-row__main">
											<span className="list-row__title">{entryName(entry)}</span>
											{entry.company ? <span className="list-row__sub">{entry.company}</span> : null}
										</span>
									</Link>
								</li>
							))}
						</ol>
					</section>
				</div>
			</main>
		</Shell>
	);
}
