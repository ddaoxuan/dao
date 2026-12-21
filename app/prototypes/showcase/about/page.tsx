import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { Mark } from "../_components/mark";
import { JsonLd, PageBar, PageHead, Shell } from "../_components/shell";
import { employer, entryPath, hasPage, timeline } from "../_data/entries";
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

/** One row of the timeline: the years, the mark, the title and who it was for. */
function TimelineRow({ when, slug, title, employer }: { when: string; slug: string; title: string; employer: string }) {
	return (
		<>
			<span className="list-row__when">{when}</span>
			<Mark slug={slug} />
			<span className="list-row__main">
				<span className="list-row__title">{title}</span>
				<span className="list-row__sub">{employer}</span>
			</span>
		</>
	);
}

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
						<h2 id="experience-head" className="list-group__title">
							Experience
						</h2>
						<ol className="list">
							{timeline().map(({ entry, position, when }) => (
								<li key={`${entry.slug}-${position.title}`}>
									{hasPage(entry) ? (
										<Link className="list-row list-row--compact list-row--marked" href={href(entryPath(entry))}>
											<TimelineRow when={when} slug={entry.slug} title={position.title} employer={employer(entry)} />
										</Link>
									) : (
										<div className="list-row list-row--compact list-row--marked">
											<TimelineRow when={when} slug={entry.slug} title={position.title} employer={employer(entry)} />
										</div>
									)}
								</li>
							))}
						</ol>
					</section>
				</div>
			</main>
		</Shell>
	);
}
