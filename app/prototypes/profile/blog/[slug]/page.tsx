import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { JsonLd } from "../../_components/json-ld";
import { Container, path, TextLink, Todo } from "../../_components/ui";
import { type Block, formatDate, getPost, posts, readingTime } from "../../_data/posts";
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
			<Container>
				<article className="py-12 sm:py-16">
					<nav aria-label="Breadcrumb" className="text-sm text-(--pf-muted)">
						<ol className="flex flex-wrap gap-x-2">
							<li>
								<Link href={path()} className="hover:text-(--pf-fg)">
									Home
								</Link>
								<span aria-hidden="true" className="ml-2">
									/
								</span>
							</li>
							<li>
								<Link href={path("/blog")} className="hover:text-(--pf-fg)">
									Writing
								</Link>
							</li>
						</ol>
					</nav>
					<header className="mt-8">
						<h1 className="text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-4xl">
							{post.title}
						</h1>
						<p className="mt-4 text-sm text-(--pf-muted)">
							By {profile.name} · <time dateTime={post.date}>{formatDate(post.date)}</time> ·{" "}
							{readingTime(post)} min read
						</p>
						<p className="mt-3 text-sm">
							<Todo>TODO: sample post, replace with real writing and date</Todo>
						</p>
					</header>
					<p className="mt-8 text-lg font-medium">{post.summary}</p>
					<div className="pf-prose mt-8">
						{post.body.map((block, index) => (
							<PostBlock key={index} block={block} />
						))}
					</div>
					<aside
						aria-label="About the author"
						className="mt-14 rounded-xl border border-(--pf-border) bg-(--pf-surface) p-6"
					>
						<p className="font-semibold">{profile.name}</p>
						<p className="mt-2 text-(--pf-muted)">
							{profile.role} at {profile.employer.name} in {profile.location.city}, with{" "}
							{profile.experience}.
						</p>
						<p className="mt-4">
							<TextLink href={path("/about")}>More about me</TextLink>
						</p>
					</aside>
				</article>
			</Container>
		</>
	);
}
