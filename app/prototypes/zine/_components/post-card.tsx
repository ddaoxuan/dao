import Link from "next/link";

import { type Post, formatPostDate } from "../_data/posts";
import { ZINE_BASE } from "../_data/profile";
import { card, colors, display, Sticker, type ZineColor } from "./ui";

const tagColors: ZineColor[] = ["yellow", "pink", "green", "lilac"];

// A post teaser. The whole card is one link, so it is one tab stop.
export function PostCard({
	post,
	headingLevel: Heading,
	index,
}: {
	post: Post;
	headingLevel: "h2" | "h3";
	index: number;
}) {
	return (
		<article className="h-full">
			<Link
				href={`${ZINE_BASE}/blog/${post.slug}`}
				className={`${card} group flex h-full flex-col gap-4 p-5 motion-safe:transition-transform hover:-translate-x-1 hover:-translate-y-1 hover:shadow-[10px_10px_0_0_#000]`}
			>
				<div className="flex flex-wrap items-center gap-3">
					<Sticker color={tagColors[index % tagColors.length]} tilt={index % 2 ? "3" : "-3"}>
						{post.tag}
					</Sticker>
					<time dateTime={post.date} className="text-sm font-black uppercase">
						{formatPostDate(post.date)}
					</time>
				</div>
				<Heading className={`${display} text-2xl group-hover:underline`}>{post.title}</Heading>
				<p className="font-medium">{post.excerpt}</p>
				<span className={`mt-auto self-start border-[3px] border-black px-2 py-0.5 text-sm font-black uppercase ${colors.yellow}`}>
					Read it →
				</span>
			</Link>
		</article>
	);
}
