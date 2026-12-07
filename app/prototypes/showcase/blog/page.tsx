import type { Metadata } from "next";
import Link from "next/link";

import { JsonLd, Masthead, Shell } from "../_components/shell";
import { POSTS, type Post, readingMinutes } from "../_data/posts";
import { absolute, href, paletteFrom, type SearchParams } from "../_lib/site";
import { formatDate, readingLabel } from "./format";
import "./blog.css";

const title = "Writing";
const description = "Writing on AI agents, software factories and Next.js e-commerce by Dawid Daoxuan. Sample posts for now.";

export const metadata: Metadata = {
	title,
	description,
	alternates: { canonical: "/prototypes/showcase/blog" },
	openGraph: { title, description, url: "/prototypes/showcase/blog" },
};

function Meta({ post }: { post: Post }) {
	return (
		<p className="blog-meta">
			<span className="post-sample">Sample</span>
			<time dateTime={post.date}>{formatDate(post.date)}</time>
			<span>{readingLabel(readingMinutes(post))}</span>
		</p>
	);
}

export default async function BlogPage({ searchParams }: { searchParams: SearchParams }) {
	const palette = await paletteFrom(searchParams);
	const [lead, ...rest] = POSTS;

	const ld = {
		"@context": "https://schema.org",
		"@type": "Blog",
		name: "Writing by Dawid Daoxuan",
		description,
		url: absolute("/blog"),
		author: { "@type": "Person", name: "Dawid Daoxuan" },
		blogPost: POSTS.map((post) => ({
			"@type": "BlogPosting",
			headline: post.title,
			description: post.summary,
			datePublished: post.date,
			url: absolute(`/blog/${post.slug}`),
			author: { "@type": "Person", name: "Dawid Daoxuan" },
		})),
	};

	return (
		<Shell palette={palette} path="/blog">
			<JsonLd data={ld} />
			<Masthead
				palette={palette}
				current="blog"
				title="Writing"
				lead="These are sample posts that show how writing will look here, while the real ones are written."
			/>
			<main id="main" className="blog-index">
				<div className="container">
					<article className="blog-lead">
						<Meta post={lead} />
						<h2 className="blog-lead__title">
							<Link href={href(palette, `/blog/${lead.slug}`)}>{lead.title}</Link>
						</h2>
						<p className="blog-lead__summary">{lead.summary}</p>
						<p>
							<Link className="textlink" href={href(palette, `/blog/${lead.slug}`)}>
								Read the post
							</Link>
						</p>
					</article>

					<ol className="blog-rows" aria-label="Earlier posts">
						{rest.map((post) => (
							<li key={post.slug}>
								<article className="blog-row">
									<h2 className="blog-row__title">
										<Link href={href(palette, `/blog/${post.slug}`)}>{post.title}</Link>
									</h2>
									<p className="blog-row__summary">{post.summary}</p>
									<Meta post={post} />
								</article>
							</li>
						))}
					</ol>
				</div>
			</main>
		</Shell>
	);
}
