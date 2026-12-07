import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { JsonLd, Masthead, Shell } from "../../_components/shell";
import { adjacentPosts, type Block, POSTS, postBySlug, readingMinutes } from "../../_data/posts";
import { absolute, href, paletteFrom, type SearchParams } from "../../_lib/site";
import { CopyButton } from "../copy-button";
import { formatDate, readingLabel } from "../format";
import "../blog.css";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
	return POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
	const post = postBySlug((await params).slug);
	if (!post) return {};
	const url = `/prototypes/showcase/blog/${post.slug}`;
	return {
		title: post.title,
		description: post.summary,
		alternates: { canonical: url },
		openGraph: {
			type: "article",
			title: post.title,
			description: post.summary,
			url,
			publishedTime: post.date,
			authors: ["Dawid Daoxuan"],
			tags: post.tags,
		},
	};
}

function Heading({ block }: { block: Extract<Block, { type: "h2" | "h3" }> }) {
	const Tag = block.type;
	return (
		<Tag id={block.id} className={`post-heading post-${block.type}`}>
			{block.text}
			<a className="post-anchor" href={`#${block.id}`} aria-label={`Link to this section: ${block.text}`}>
				#
			</a>
		</Tag>
	);
}

function BlockView({ block }: { block: Block }) {
	switch (block.type) {
		case "p":
			return <p>{block.text}</p>;
		case "h2":
		case "h3":
			return <Heading block={block} />;
		case "ul":
			return (
				<ul className="post-list">
					{block.items.map((item) => (
						<li key={item}>{item}</li>
					))}
				</ul>
			);
		case "ol":
			return (
				<ol className="post-list">
					{block.items.map((item) => (
						<li key={item}>{item}</li>
					))}
				</ol>
			);
		case "code": {
			const caption = block.filename ?? block.lang;
			return (
				<figure className="post-code">
					<figcaption className="post-code__caption">
						<span className="post-code__file">{caption}</span>
						{block.filename ? <span className="post-code__lang">{block.lang}</span> : null}
						<CopyButton code={block.code} label={`Copy the code from ${caption}`} />
					</figcaption>
					{/* tabIndex lets keyboard users scroll a long line sideways. */}
					<pre tabIndex={0} aria-label={`Code: ${caption}`}>
						<code>{block.code}</code>
					</pre>
				</figure>
			);
		}
		case "quote":
			return (
				<blockquote className="post-quote">
					<p>{block.text}</p>
				</blockquote>
			);
		case "note":
			return (
				<aside className="post-note" aria-label="Note">
					<p>{block.text}</p>
				</aside>
			);
	}
}

export default async function PostPage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
	const { slug } = await params;
	const post = postBySlug(slug);
	if (!post) notFound();
	const palette = await paletteFrom(searchParams);
	const minutes = readingMinutes(post);
	const { newer, older } = adjacentPosts(post.slug);
	const toc = post.body.filter((block) => block.type === "h2");

	const ld = {
		"@context": "https://schema.org",
		"@type": "BlogPosting",
		headline: post.title,
		description: post.summary,
		datePublished: post.date,
		keywords: post.tags.join(", "),
		url: absolute(`/blog/${post.slug}`),
		mainEntityOfPage: absolute(`/blog/${post.slug}`),
		author: { "@type": "Person", name: "Dawid Daoxuan", url: absolute("") },
	};

	return (
		<Shell palette={palette} path={`/blog/${post.slug}`}>
			<JsonLd data={ld} />
			<Masthead palette={palette} current="blog" title={post.title} lead={post.summary}>
				<div className="post-meta">
					<span className="post-sample">Sample</span>
					<time dateTime={post.date}>{formatDate(post.date)}</time>
					<span>{readingLabel(minutes)}</span>
					<ul className="post-tags" aria-label="Tags">
						{post.tags.map((tag) => (
							<li key={tag}>{tag}</li>
						))}
					</ul>
				</div>
			</Masthead>

			<div className="post-cover" aria-hidden="true">
				<div className="container post-cover__inner">
					<span className="post-cover__rule" />
					<p className="post-cover__title">{post.title}</p>
					<p className="post-cover__by">Dawid Daoxuan, {formatDate(post.date)}</p>
				</div>
			</div>

			<main id="main" className="container post-layout">
				{toc.length > 0 ? (
					<nav className="post-toc" aria-label="On this page">
						<p className="post-toc__title">On this page</p>
						<ol>
							{toc.map((block) => (
								<li key={block.id}>
									<a href={`#${block.id}`}>{block.text}</a>
								</li>
							))}
						</ol>
					</nav>
				) : null}

				<article className="post-body">
					{post.body.map((block, index) => (
						// Blocks are static and never reorder, so the index is a stable key.
						<BlockView key={index} block={block} />
					))}

					<nav className="post-pager" aria-label="More writing">
						<div className="post-pager__links">
							{newer ? (
								<Link className="post-pager__link post-pager__link--newer" href={href(palette, `/blog/${newer.slug}`)} rel="prev">
									<span className="post-pager__label">Newer post</span>
									<span className="post-pager__title">{newer.title}</span>
								</Link>
							) : null}
							{older ? (
								<Link className="post-pager__link post-pager__link--older" href={href(palette, `/blog/${older.slug}`)} rel="next">
									<span className="post-pager__label">Older post</span>
									<span className="post-pager__title">{older.title}</span>
								</Link>
							) : null}
						</div>
						<Link className="textlink" href={href(palette, "/blog")}>
							All writing
						</Link>
					</nav>
				</article>
			</main>
		</Shell>
	);
}
