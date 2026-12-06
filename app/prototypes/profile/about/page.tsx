import type { Metadata } from "next";

import { SayHello, TodoList } from "../_components/blocks";
import { JsonLd } from "../_components/json-ld";
import { Container, Copy, Section, Todo } from "../_components/ui";
import { openSource, principles, skills, talks, timeline } from "../_data/expertise";
import { profile } from "../_data/profile";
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

			<section aria-labelledby="about-heading" className="py-16 sm:py-20">
				<Container>
					<h1
						id="about-heading"
						className="text-4xl leading-[1.1] font-semibold tracking-tight sm:text-5xl"
					>
						About
					</h1>
					<p className="mt-5 max-w-2xl text-lg text-(--pf-muted)">
						I&apos;m {profile.name}, a {profile.role} at {profile.employer.name} based in{" "}
						{profile.location.city}, with {profile.experience}.
					</p>
				</Container>
			</section>

			<Section
				id="experience"
				title="Experience"
				lead={`I'm currently a ${profile.role} at ${profile.employer.name}; before that I built e-commerce storefronts with Next.js.`}
			>
				<ol className="border-l border-(--pf-border)">
					{timeline.map((role, index) => (
						<li key={index} className="relative pb-8 pl-6 last:pb-0">
							<span
								aria-hidden="true"
								className="absolute top-2 -left-[5px] size-2.5 rounded-full bg-(--pf-accent)"
							/>
							<p className="text-sm text-(--pf-muted)">
								<Copy text={role.period} />
							</p>
							<h3 className="mt-1 font-semibold">
								<Copy text={role.title} /> · <Copy text={role.org} />
							</h3>
							<p className="mt-1 text-(--pf-muted)">
								<Copy text={role.detail} />
							</p>
						</li>
					))}
				</ol>
			</Section>

			<Section
				id="principles"
				title="How I work"
				lead="I measure before I optimise, ship less JavaScript and write my reasoning down."
			>
				<p className="mb-5 text-sm">
					<Todo>TODO: draft principles, confirm or rewrite in your own words</Todo>
				</p>
				<dl className="grid gap-4 sm:grid-cols-2">
					{principles.map((item) => (
						<div
							key={item.title}
							className="rounded-xl border border-(--pf-border) bg-(--pf-surface) p-5"
						>
							<dt className="font-semibold">{item.title}</dt>
							<dd className="mt-2 text-sm text-(--pf-muted)">{item.detail}</dd>
						</div>
					))}
				</dl>
			</Section>

			<Section
				id="skills"
				title="Skills"
				lead="My core stack is Next.js, React and Vercel, applied to e-commerce."
			>
				<ul className="flex flex-wrap gap-2">
					{skills.map((skill) => (
						<li
							key={skill}
							className="rounded-full border border-(--pf-border) bg-(--pf-surface) px-3 py-1 text-sm"
						>
							{skill}
						</li>
					))}
				</ul>
			</Section>

			<Section id="talks" title="Talks" lead="Talks and podcast appearances.">
				<TodoList items={talks} />
			</Section>

			<Section id="open-source" title="Open source" lead="Open-source projects and contributions.">
				<TodoList items={openSource} />
			</Section>

			<Section
				id="contact"
				title="Say hello"
				lead="I'm always happy to talk about Next.js, performance and commerce."
			>
				<SayHello />
			</Section>
		</>
	);
}
