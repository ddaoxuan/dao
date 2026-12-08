import type { Metadata } from "next";
import Link from "next/link";

import { EssayList, Photo } from "./_components/blocks";
import { Console } from "./_components/console";
import { JsonLd } from "./_components/json-ld";
import { Container, path } from "./_components/ui";
import { photos } from "./_data/photos";
import { posts } from "./_data/posts";
import { profile } from "./_data/profile";
import { pageMetadata, personSchema, websiteSchema } from "./_data/seo";

// GitHub activity and London weather refresh hourly (ISR); everything else is static.
export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({
	title: `${profile.name}, ${profile.role} at ${profile.employer.name}`,
	description: `${profile.role} at ${profile.employer.name}, based in ${profile.location.city}. 5+ years building e-commerce storefronts with Next.js. Writing on Next.js performance.`,
	path: "",
});

export default function ProfileHomePage() {
	return (
		<>
			<JsonLd data={websiteSchema()} />
			<JsonLd data={personSchema()} />

			<Console />

			<section aria-labelledby="writing-heading" className="section">
				<Container>
					<h2 id="writing-heading">Writing</h2>
					<EssayList posts={posts} />
					<p className="more">
						<Link href={path("/blog")}>All writing</Link>
					</p>
				</Container>
			</section>

			<section aria-labelledby="about-heading" className="section">
				<Container className="about">
					<Photo slot={photos.london} sizes="(min-width: 60rem) 40vw, 100vw" />
					<div className="about__text">
						<h2 id="about-heading">About</h2>
						<p className="lead">
							Based in {profile.location.city}. I write here about Next.js performance for
							e-commerce.
						</p>
						<p>
							<Link href={path("/about")}>Experience and photos</Link>
						</p>
					</div>
				</Container>
			</section>

		</>
	);
}
