import type { Metadata } from "next";

import { Contact } from "../_components/blocks";
import { JsonLd } from "../_components/json-ld";
import { Container, Fill } from "../_components/ui";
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
						{profile.location.city}. I&apos;ve spent 5+ years building e-commerce
						storefronts with Next.js.
					</p>
				</Container>
			</section>

			<section aria-labelledby="experience-heading" className="section">
				<Container>
					<h2 id="experience-heading">Experience</h2>
					<ol className="rows cv">
						<li>
							<span className="row__when is-now">Now</span>
							<div className="row__main">
								<h3>{profile.role}</h3>
								<p>{profile.employer.name}</p>
							</div>
						</li>
						<li>
							<span className="row__when">Before</span>
							<div className="row__main">
								<Fill name="earlier-roles">{slots.earlierRoles}</Fill>
							</div>
						</li>
					</ol>
				</Container>
			</section>

			<Contact />
		</>
	);
}
