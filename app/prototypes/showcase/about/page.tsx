import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { Mark } from "../_components/mark";
import { JsonLd, PageBar, PageHead, Shell } from "../_components/shell";
import { entryName, entryPath, entryWhen } from "../_data/entries";
import { WORK } from "../_data/work";
import portrait from "../_images/portrait.jpg";
import { aboutLd } from "../_lib/jsonld";
import { pageMetadata } from "../_lib/metadata";
import { href } from "../_lib/site";
import { ABOUT_PAGE } from "../_data/pages";

export const metadata: Metadata = pageMetadata({
	title: ABOUT_PAGE.title,
	description: ABOUT_PAGE.bio[0],
	path: "/about",
	type: "profile",
});

export default function AboutPage() {
	return (
		<Shell>
			<JsonLd data={aboutLd()} />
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
							{WORK.map((entry) => (
								<li key={entry.slug}>
									<Link className="list-row list-row--compact list-row--marked" href={href(entryPath(entry))}>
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
