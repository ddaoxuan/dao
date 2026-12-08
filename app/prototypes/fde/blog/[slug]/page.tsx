import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { focusRing } from "../../_components/focus";
import { StatusPill } from "../../_components/status-pill";
import { getPost, posts, readingMinutes, type PostBlock } from "../../_data/posts";
import { BASE_PATH, formatDate } from "../../_data/site";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
	return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const post = getPost((await params).slug);
	if (!post) return {};
	return { title: post.title, description: post.summary };
}

function Block({ block }: { block: PostBlock }) {
	switch (block.type) {
		case "h2":
			return (
				<h2 className="mt-10 text-xl font-semibold tracking-tight text-white">{block.text}</h2>
			);
		case "code":
			return (
				<figure className="my-6 overflow-hidden rounded-xl border border-white/[0.08] bg-[#0a0a0a]">
					<figcaption className="flex items-center justify-between border-b border-white/[0.08] px-4 py-2 font-mono text-[11px] text-neutral-500">
						<span>{block.filename ?? "snippet"}</span>
						<span className="uppercase tracking-wider">{block.lang}</span>
					</figcaption>
					<pre
						tabIndex={0}
						className={`overflow-x-auto p-4 text-[13px] leading-relaxed text-neutral-200 ${focusRing} focus-visible:ring-inset focus-visible:ring-offset-0`}
					>
						<code>{block.code}</code>
					</pre>
				</figure>
			);
		default:
			return <p className="mt-5 text-pretty leading-7 text-neutral-300">{block.text}</p>;
	}
}

export default async function BlogPost({ params }: Props) {
	const post = getPost((await params).slug);
	if (!post) notFound();

	return (
		<article className="mx-auto max-w-2xl">
			<Link
				href={`${BASE_PATH}/blog`}
				className={`mb-8 inline-flex items-center gap-1.5 rounded font-mono text-[12px] text-neutral-500 hover:text-white ${focusRing}`}
			>
				<ArrowLeft aria-hidden="true" className="size-3.5" />
				All posts
			</Link>
			<header className="fde-rise border-b border-white/[0.08] pb-8">
				<div className="flex flex-wrap items-center gap-2 font-mono text-[12px] text-neutral-500">
					<time dateTime={post.date}>{formatDate(post.date)}</time>
					<span aria-hidden="true">·</span>
					<span>{readingMinutes(post)} min read</span>
					<StatusPill tone="amber">placeholder</StatusPill>
				</div>
				<h1 className="mt-4 text-balance text-3xl font-semibold tracking-tight text-white sm:text-4xl">
					{post.title}
				</h1>
				<p className="mt-3 text-lg text-neutral-400">{post.summary}</p>
				<ul className="mt-4 flex flex-wrap gap-1.5">
					{post.tags.map((tag) => (
						<li
							key={tag}
							className="rounded-full border border-white/10 px-2 py-0.5 font-mono text-[11px] text-neutral-400"
						>
							{tag}
						</li>
					))}
				</ul>
			</header>
			<div className="pt-2">
				{post.body.map((block, i) => (
					<Block key={i} block={block} />
				))}
			</div>
		</article>
	);
}
