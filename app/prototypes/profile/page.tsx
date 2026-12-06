import type { Metadata } from "next";

import { Contact, EssayList } from "./_components/blocks";
import { JsonLd } from "./_components/json-ld";
import { Container } from "./_components/ui";
import { posts } from "./_data/posts";
import { profile } from "./_data/profile";
import { pageMetadata, personSchema, websiteSchema } from "./_data/seo";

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

			<section aria-labelledby="intro-heading" className="banner banner--home">
				<Container>
					<h1 id="intro-heading">{profile.name}</h1>
					<p className="lead">
						{profile.role} at {profile.employer.name}, based in {profile.location.city}. I&apos;ve
						spent 5+ years building e-commerce storefronts with Next.js.
					</p>
				</Container>
			</section>

			<section aria-labelledby="writing-heading" className="section">
				<Container>
					<h2 id="writing-heading">Writing</h2>
					<EssayList posts={posts} />
				</Container>
			</section>

			<Contact />
		</>
	);
}
