import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Container, SampleTag } from "../../components/grid";
import { BASE, type Block, formatDate, getPost, pad, posts } from "../../content";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
	return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const { slug } = await params;
	const post = getPost(slug);
	if (!post) return {};
	return { title: post.title, description: post.excerpt };
}

function PostBlock({ block }: { block: Block }) {
	switch (block.type) {
		case "paragraph":
			return <p>{block.text}</p>;
		case "heading":
			return (
				<h2 className="pt-6 text-2xl font-semibold tracking-tight">
					{block.text}
				</h2>
			);
		case "code":
			return (
				<figure className="border-y border-black">
					<figcaption className="border-b border-neutral-300 py-2 font-mono text-[11px] uppercase tracking-wider text-neutral-500">
						{block.language}
					</figcaption>
					<pre className="overflow-x-auto py-4 font-mono text-[13px] leading-relaxed">
						<code>{block.code}</code>
					</pre>
				</figure>
			);
	}
}

export default async function PostPage({ params }: Props) {
	const { slug } = await params;
	const index = posts.findIndex((p) => p.slug === slug);
	const post = posts[index];
	if (!post) notFound();

	return (
		<Container>
			<article className="grid grid-cols-1 gap-x-6 gap-y-8 pt-12 pb-24 md:grid-cols-12 md:pt-24">
				<header className="md:col-span-12">
					<p className="font-mono text-sm">
						<Link
							href={`${BASE}/blog`}
							className="text-neutral-500 hover:text-[var(--ed-accent)]"
						>
							← Writing
						</Link>
					</p>
					<h1 className="mt-8 max-w-[16ch] text-[clamp(2.5rem,8vw,7rem)] font-semibold leading-[0.92] tracking-[-0.05em]">
						{post.title}
					</h1>
				</header>

				<aside className="border-t border-black pt-4 font-mono text-xs text-neutral-500 md:col-span-3">
					<dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 md:grid-cols-1">
						<dt className="text-[var(--ed-accent)]">No.</dt>
						<dd>{pad(index + 1)}</dd>
						<dt className="text-[var(--ed-accent)]">Date</dt>
						<dd>
							<time dateTime={post.date}>{formatDate(post.date)}</time>
						</dd>
						<dt className="text-[var(--ed-accent)]">Read</dt>
						<dd>{post.readingTime}</dd>
					</dl>
					<p className="mt-4">
						<SampleTag>Sample post</SampleTag>
					</p>
				</aside>

				<div className="min-w-0 border-t border-black pt-4 md:col-span-9 lg:col-span-7">
					<p className="text-xl leading-snug tracking-tight md:text-2xl">
						{post.excerpt}
					</p>
					<div className="mt-8 space-y-5 text-[17px] leading-relaxed">
						{post.blocks.map((block, i) => (
							<PostBlock key={i} block={block} />
						))}
					</div>
					<p className="mt-16 border-t border-neutral-300 pt-4 text-sm">
						<Link
							href={`${BASE}/blog`}
							className="underline decoration-1 underline-offset-4 hover:text-[var(--ed-accent)]"
						>
							Back to all writing
						</Link>
					</p>
				</div>
			</article>
		</Container>
	);
}
