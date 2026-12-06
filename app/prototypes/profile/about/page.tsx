import type { Metadata } from "next";

import { JsonLd } from "../_components/json-ld";
import { Container, Fill } from "../_components/ui";
import { principles, skills } from "../_data/expertise";
import { profile, slots } from "../_data/profile";
import { breadcrumbSchema, pageMetadata, profilePageSchema } from "../_data/seo";

export const metadata: Metadata = pageMetadata({
	title: `About ${profile.name}`,
	description: `${profile.name} is a ${profile.role} at ${profile.employer.name} in ${profile.location.city}, with ${profile.experience}. Experience, engineering principles and skills.`,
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
					<h1 id="about-heading">{profile.name}</h1>
					<p className="lead">
						{profile.role} at {profile.employer.name}, based in {profile.location.city}.
					</p>
				</Container>
			</section>

			<section aria-labelledby="experience-heading" className="section">
				<Container>
					<div className="head">
						<h2 id="experience-heading">Where I have worked</h2>
					</div>
					<table className="table">
						<thead>
							<tr>
								<th scope="col">When</th>
								<th scope="col">Role</th>
								<th scope="col">Where</th>
							</tr>
						</thead>
						<tbody>
							<tr>
								<td>Now</td>
								<td>{profile.role}</td>
								<td>{profile.employer.name}</td>
							</tr>
							<tr>
								<td>5+ years</td>
								<td>E-commerce storefronts with Next.js</td>
								<td>
									<Fill name="earlier-roles">{slots.earlierRoles}</Fill>
								</td>
							</tr>
						</tbody>
					</table>
				</Container>
			</section>

			<section aria-labelledby="principles-heading" className="section">
				<Container>
					<div className="head">
						<h2 id="principles-heading">How I work</h2>
					</div>
					<ul className="principles">
						{principles.map((item) => (
							<li key={item.title}>
								<h3>{item.title}</h3>
								<p>{item.detail}</p>
							</li>
						))}
					</ul>
				</Container>
			</section>

			<section aria-labelledby="skills-heading" className="band-paper">
				<Container>
					<div className="head">
						<h2 id="skills-heading">Tools I reach for</h2>
					</div>
					<ul className="skills">
						{skills.map((skill) => (
							<li key={skill}>{skill}</li>
						))}
					</ul>
				</Container>
			</section>

			<section aria-labelledby="elsewhere-heading" className="section">
				<Container className="cols">
					<div className="head elsewhere-head">
						<h2 id="elsewhere-heading">Elsewhere</h2>
						<p className="lead">
							<Fill name="in-public">{slots.inPublic}</Fill>
						</p>
					</div>
					<ul className="reach">
						{profile.links.map((link) => (
							<li key={link.label}>
								<a href={link.href} target="_blank" rel="noopener noreferrer">
									{link.label}
								</a>
							</li>
						))}
					</ul>
				</Container>
			</section>
		</>
	);
}
