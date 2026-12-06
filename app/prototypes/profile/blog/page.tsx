import type { Metadata } from "next";

import { EssayIndex, SayHello } from "../_components/blocks";
import { JsonLd } from "../_components/json-ld";
import { Container } from "../_components/ui";
import { posts } from "../_data/posts";
import { profile } from "../_data/profile";
import { blogSchema, breadcrumbSchema, pageMetadata } from "../_data/seo";

const description = `Writing by ${profile.name} on Next.js performance for commerce: Core Web Vitals, ISR and Partial Prerendering, and moving storefronts to Vercel.`;

export const metadata: Metadata = pageMetadata({
	title: `Writing · ${profile.name}`,
	description,
	path: "/blog",
});

export default function BlogIndexPage() {
	return (
		<>
			<JsonLd data={blogSchema(posts, description)} />
			<JsonLd
				data={breadcrumbSchema([
					{ name: "Home", path: "" },
					{ name: "Writing", path: "/blog" },
				])}
			/>
			<section aria-labelledby="blog-heading" className="banner">
				<Container>
					<h1 id="blog-heading">Writing</h1>
					<p className="lead">Notes on making Next.js commerce sites fast, newest first.</p>
				</Container>
			</section>
			<section aria-label="Essays" className="section">
				<Container>
					<EssayIndex posts={posts} full />
				</Container>
			</section>
			<SayHello />
		</>
	);
}
