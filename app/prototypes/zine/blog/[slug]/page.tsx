import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { button, card, colors, display, PlaceholderNote, Sticker } from "../../_components/ui";
import { type PostBlock, formatPostDate, getPost, posts } from "../../_data/posts";
import { ZINE_BASE } from "../../_data/profile";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
	return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const post = getPost((await params).slug);
	if (!post) return {};

	return { title: post.title, description: post.excerpt };
}

function Block({ block }: { block: PostBlock }) {
	switch (block.type) {
		case "p":
			return <p className="text-lg font-medium leading-relaxed">{block.text}</p>;
		case "h2":
			return <h2 className={`${display} mt-4 text-3xl sm:text-4xl`}>{block.text}</h2>;
		case "code":
			return (
				<figure className="border-4 border-black bg-black shadow-[6px_6px_0_0_#FF4FA3]">
					<figcaption className="border-b-4 border-black bg-[#FFD60A] px-3 py-1 text-xs font-black uppercase tracking-wider">
						{block.lang}
					</figcaption>
					<pre tabIndex={0} className="overflow-x-auto p-4 text-sm leading-relaxed text-[#C8FF3D]">
						<code>{block.code}</code>
					</pre>
				</figure>
			);
	}
}

export default async function ZinePost({ params }: Props) {
	const post = getPost((await params).slug);
	if (!post) notFound();

	return (
		<article className="mx-auto max-w-3xl px-4 py-12 sm:px-8 sm:py-16">
			<Link href={`${ZINE_BASE}/blog`} className={`${button} ${colors.white} text-sm`}>
				<ArrowLeft aria-hidden="true" className="size-4" strokeWidth={3} /> All posts
			</Link>

			<header className="mt-10">
				<div className="flex flex-wrap items-center gap-3">
					<Sticker color="green" tilt="-3">
						{post.tag}
					</Sticker>
					<time dateTime={post.date} className="text-sm font-black uppercase">
						{formatPostDate(post.date)}
					</time>
				</div>
				<h1 className={`${display} mt-5 text-4xl sm:text-6xl`}>{post.title}</h1>
				<div className="mt-5">
					<PlaceholderNote>Placeholder post: draft copy for the prototype.</PlaceholderNote>
				</div>
			</header>

			<div className={`${card} mt-10 flex flex-col gap-6 p-5 sm:p-8`}>
				{post.body.map((block, index) => (
					<Block key={index} block={block} />
				))}
			</div>
		</article>
	);
}
