import type { Metadata } from "next";

import { Contact, Photo } from "../_components/blocks";
import { JsonLd } from "../_components/json-ld";
import { Container, Fill } from "../_components/ui";
import { photos } from "../_data/photos";
import { profile, slots } from "../_data/profile";
import { breadcrumbSchema, pageMetadata, profilePageSchema } from "../_data/seo";

export const metadata: Metadata = pageMetadata({
	title: `About ${profile.name}`,
	description: `${profile.name} is a ${profile.role} at ${profile.employer.name}, based in ${profile.location.city}, with ${profile.experience}.`,
	path: "/about",
	type: "profile",
});

export default function AboutPage() {
	return (
		<>
			<JsonLd data={profilePageSchema()} />
			<JsonLd
				data={breadcrumbSchema([
					{ name: "Home", path: "" },
					{ name: "About", path: "/about" },
				])}
			/>

			<section aria-labelledby="about-heading" className="banner">
				<Container>
					<h1 id="about-heading">About</h1>
					<p className="lead">
						I&apos;m a {profile.role} at {profile.employer.name}, based in{" "}
						{profile.location.city}. I&apos;ve spent 5+ years building e-commerce storefronts
						with Next.js.
					</p>
				</Container>
			</section>

			<section aria-labelledby="experience-heading" className="section">
				<Container>
					<h2 id="experience-heading">Experience</h2>
					<ol className="cv">
						<li>
							<span className="cv__when is-now">Now</span>
							<span className="cv__role">{profile.role}</span>
							<span className="cv__org">{profile.employer.name}</span>
						</li>
						<li>
							<span className="cv__when">Before</span>
							<span className="cv__role">
								<Fill name="earlier-roles">{slots.earlierRoles}</Fill>
							</span>
						</li>
					</ol>
				</Container>
			</section>

			<section aria-labelledby="photos-heading" className="section">
				<Container>
					<h2 id="photos-heading">Photos</h2>
					<div className="photos">
						<Photo slot={photos.talk} sizes="(min-width: 60rem) 66vw, 100vw" />
						<Photo slot={photos.desk} sizes="(min-width: 60rem) 33vw, 100vw" />
					</div>
				</Container>
			</section>

			<Contact />
		</>
	);
}
