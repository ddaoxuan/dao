import type { Metadata } from "next";

import { PostList } from "../_components/blocks";
import { JsonLd } from "../_components/json-ld";
import { Container } from "../_components/ui";
import { posts } from "../_data/posts";
import { absoluteUrl, profile } from "../_data/profile";
import { breadcrumbSchema, pageMetadata } from "../_data/seo";

const description = `Writing by ${profile.name} on Next.js performance for commerce: Core Web Vitals, ISR and Partial Prerendering, and moving storefronts to Vercel.`;

export const metadata: Metadata = pageMetadata({
	title: `Writing · ${profile.name}`,
	description,
	path: "/blog",
});

export default function BlogIndexPage() {
	return (
		<>
			<JsonLd
				data={{
					"@context": "https://schema.org",
					"@type": "Blog",
					name: `${profile.name}: writing`,
					description,
					url: absoluteUrl("/blog"),
					author: { "@type": "Person", "@id": `${absoluteUrl()}#person`, name: profile.name },
					blogPost: posts.map((post) => ({
						"@type": "BlogPosting",
						headline: post.title,
						url: absoluteUrl(`/blog/${post.slug}`),
						datePublished: post.date,
					})),
				}}
			/>
			<JsonLd
				data={breadcrumbSchema([
					{ name: "Home", path: "" },
					{ name: "Writing", path: "/blog" },
				])}
			/>
			<Container>
				<div className="py-16 sm:py-20">
					<h1 className="text-4xl leading-[1.1] font-semibold tracking-tight sm:text-5xl">
						Writing
					</h1>
					<p className="mt-5 max-w-2xl text-lg text-(--pf-muted)">
						Notes on making Next.js commerce sites fast, from the work I do with storefront teams.
					</p>
					<div className="mt-10">
						<PostList posts={posts} headingLevel={2} />
					</div>
				</div>
			</Container>
		</>
	);
}
