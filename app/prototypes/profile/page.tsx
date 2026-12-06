import type { Metadata } from "next";

import { AreaCard, FaqList, PostList, SayHello, TodoList } from "./_components/blocks";
import { JsonLd } from "./_components/json-ld";
import { ButtonLink, Container, path, Section, TextLink, Todo } from "./_components/ui";
import { areas, selectedWork } from "./_data/expertise";
import { faq } from "./_data/faq";
import { posts } from "./_data/posts";
import { profile, TODO } from "./_data/profile";
import { faqSchema, pageMetadata, personSchema, websiteSchema } from "./_data/seo";

const description = `${profile.name} is a London-based ${profile.role} at ${profile.employer.name}, with ${profile.experience}. Writing on Next.js performance, commerce storefronts and the Vercel platform.`;

export const metadata: Metadata = pageMetadata({
	title: `${profile.name}: Next.js performance and commerce storefronts`,
	description,
	path: "",
});

const proof = [
	{ label: "Now", value: `${profile.role} at ${profile.employer.name}` },
	{ label: "Experience", value: "5+ years on e-commerce storefronts" },
	{ label: "Stack", value: "Next.js, React, Vercel" },
	{ label: "Based in", value: profile.location.city },
];

export default function ProfileHomePage() {
	return (
		<>
			<JsonLd data={websiteSchema()} />
			<JsonLd data={personSchema()} />
			<JsonLd data={faqSchema(faq)} />

			<section aria-labelledby="intro-heading" className="py-16 sm:py-24">
				<Container>
					<p className="text-sm text-(--pf-muted)">
						{profile.name} · {profile.role} at {profile.employer.name} · {profile.location.city}
					</p>
					<h1
						id="intro-heading"
						className="mt-3 text-3xl leading-[1.15] font-semibold tracking-tight text-balance sm:text-5xl"
					>
						{profile.positioning}
					</h1>
					<p className="mt-5 max-w-2xl text-lg text-(--pf-muted)">
						I&apos;m {profile.name}, a {profile.role} at {profile.employer.name} with{" "}
						{profile.experience}. I write about what I learn along the way.
					</p>
					<div className="mt-8 flex flex-wrap gap-3">
						<ButtonLink href={path("/blog")}>Read the writing</ButtonLink>
						<ButtonLink href={path("/about")} variant="secondary">
							About me
						</ButtonLink>
					</div>
				</Container>
			</section>

			<section aria-label="At a glance" className="border-t border-(--pf-border) py-8">
				<Container>
					<dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
						{proof.map((item) => (
							<div key={item.label}>
								<dt className="text-xs tracking-wide text-(--pf-muted) uppercase">
									{item.label}
								</dt>
								<dd className="mt-1 text-sm font-medium">{item.value}</dd>
							</div>
						))}
					</dl>
				</Container>
			</section>

			<Section
				id="expertise"
				title="What I work on"
				lead="I work on three things: Next.js performance, commerce storefronts and the Vercel platform."
			>
				<div className="grid gap-4 md:grid-cols-3">
					{areas.map((area) => (
						<AreaCard key={area.id} area={area} />
					))}
				</div>
			</Section>

			<Section
				id="work"
				title="Selected work"
				lead="Selected projects, each with the problem, what changed and what it led to."
			>
				<TodoList items={selectedWork} />
			</Section>

			<Section
				id="writing"
				title="Latest writing"
				lead="I write about making Next.js commerce sites fast: Core Web Vitals, caching and migrations."
			>
				<PostList posts={posts.slice(0, 3)} />
				<p className="mt-6">
					<TextLink href={path("/blog")}>All writing</TextLink>
				</p>
			</Section>

			<Section id="now" title="Now" lead="What I'm focused on lately.">
				<p>
					<Todo>{TODO.now}</Todo>
				</p>
			</Section>

			<Section id="faq" title="FAQ" lead="Short answers to what people ask first.">
				<FaqList items={faq} />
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
