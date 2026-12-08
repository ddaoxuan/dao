import type { Metadata } from "next";

import { PostCard } from "../_components/post-card";
import { display, PlaceholderNote, Sticker } from "../_components/ui";
import { posts } from "../_data/posts";

export const metadata: Metadata = {
	title: "Blog",
	description: "Notes on Next.js storefronts, caching and life as a Forward Deployed Engineer.",
};

export default function ZineBlog() {
	return (
		<div className="mx-auto max-w-6xl px-4 py-12 sm:px-8 sm:py-16">
			<div className="flex flex-wrap items-center gap-4">
				<h1 className={`${display} text-6xl sm:text-8xl`}>The Blog</h1>
				<Sticker color="pink" tilt="6">
					{posts.length} posts
				</Sticker>
			</div>
			<p className="mt-4 max-w-2xl text-lg font-medium">
				Field notes from storefront performance work: caching, rendering and the
				odd career ramble.
			</p>
			<div className="mt-4">
				<PlaceholderNote>Placeholder posts for the prototype.</PlaceholderNote>
			</div>
			<ol className="mt-10 grid gap-8 md:grid-cols-2">
				{posts.map((post, index) => (
					<li key={post.slug}>
						<PostCard post={post} headingLevel="h2" index={index} />
					</li>
				))}
			</ol>
		</div>
	);
}
