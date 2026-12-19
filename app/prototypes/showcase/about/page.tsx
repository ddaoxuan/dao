import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { Mark } from "../_components/mark";
import { JsonLd, PageBar, PageHead, Shell } from "../_components/shell";
import { employer, entryPath, timeline } from "../_data/entries";
import { PROFILE, SAME_AS } from "../_data/profile";
import portrait from "../_images/portrait.jpg";
import { BASE, SITE_URL, absolute, href } from "../_lib/site";
import { ABOUT_PAGE } from "../_data/pages";

export const metadata: Metadata = {
	title: "About",
	description: "Forward Deployed Engineer at Vercel. AI agents, software factories, Next.js e-commerce.",
	alternates: { canonical: `${BASE}/about` },
	openGraph: { title: "About Dawid Dao Xuan", url: `${BASE}/about`, type: "profile" },
};

export default function AboutPage() {
	const ld = {
		"@context": "https://schema.org",
		"@type": "ProfilePage",
		url: absolute("/about"),
		mainEntity: {
			"@type": "Person",
			name: PROFILE.name,
			jobTitle: PROFILE.role,
			worksFor: { "@type": "Organization", name: "Vercel", url: "https://vercel.com" },
			url: SITE_URL,
			image: PROFILE.portrait,
			knowsAbout: ["AI agents", "Software factories", "Agentic engineering", "Next.js", "E-commerce", "Web performance"],
			sameAs: SAME_AS,
		},
	};

	return (
		<Shell>
			<JsonLd data={ld} />
			<PageBar current="about" />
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
							{timeline().map(({ entry, position, when }) => (
								<li key={`${entry.slug}-${position.title}`}>
									<Link className="list-row list-row--compact list-row--marked" href={href(entryPath(entry))}>
										<span className="list-row__when">{when}</span>
										<Mark slug={entry.slug} />
										<span className="list-row__main">
											<span className="list-row__title">{position.title}</span>
											<span className="list-row__sub">{employer(entry)}</span>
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
