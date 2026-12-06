import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PostMeta } from "../../_components/blocks";
import { JsonLd } from "../../_components/json-ld";
import { Container, path } from "../../_components/ui";
import { type Block, getPost, posts } from "../../_data/posts";
import { profile } from "../../_data/profile";
import { blogPostingSchema, breadcrumbSchema, pageMetadata } from "../../_data/seo";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
	return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const post = getPost((await params).slug);
	if (!post) return {};
	return pageMetadata({
		title: `${post.title} · ${profile.name}`,
		description: post.summary,
		path: `/blog/${post.slug}`,
		type: "article",
		publishedTime: post.date,
	});
}

function PostBlock({ block }: { block: Block }) {
	switch (block.type) {
		case "h2":
			return <h2>{block.text}</h2>;
		case "ul":
			return (
				<ul>
					{block.items.map((item) => (
						<li key={item}>{item}</li>
					))}
				</ul>
			);
		case "code":
			return (
				<pre tabIndex={0}>
					<code>{block.text}</code>
				</pre>
			);
		default:
			return <p>{block.text}</p>;
	}
}

export default async function PostPage({ params }: Props) {
	const post = getPost((await params).slug);
	if (!post) notFound();

	return (
		<>
			<JsonLd data={blogPostingSchema(post)} />
			<JsonLd
				data={breadcrumbSchema([
					{ name: "Home", path: "" },
					{ name: "Writing", path: "/blog" },
					{ name: post.title, path: `/blog/${post.slug}` },
				])}
			/>
			<section aria-labelledby="post-title" className="banner post-head">
				<Container>
					<nav aria-label="Breadcrumb" className="crumbs">
						<ol>
							<li>
								<Link href={path()}>Home</Link>
							</li>
							<li>
								<Link href={path("/blog")}>Writing</Link>
							</li>
						</ol>
					</nav>
					<h1 id="post-title">{post.title}</h1>
					<PostMeta post={post} />
					<p className="lead">{post.summary}</p>
					<Image
						src={path(`/blog/${post.slug}/cover`)}
						alt=""
						width={1200}
						height={630}
						unoptimized
						priority
						className="post-cover"
					/>
				</Container>
			</section>
			<section aria-label="Essay" className="section">
				<Container>
					<article className="prose" aria-labelledby="post-title">
						{post.body.map((block, index) => (
							<PostBlock key={index} block={block} />
						))}
					</article>
				</Container>
			</section>
		</>
	);
}
