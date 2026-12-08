import type { Metadata } from "next";
import Link from "next/link";
import { PromptLine } from "../_components/prompt-line";
import { link } from "../_components/styles";
import { BASE, lsDate, posts, postSize, readingMinutes } from "../content";

export const metadata: Metadata = {
	title: "blog",
	description: "Notes on Next.js, e-commerce performance and forward deployed engineering.",
};

function humanSize(bytes: number): string {
	return bytes < 1024 ? `${bytes}B` : `${(bytes / 1024).toFixed(1)}K`;
}

export default function BlogIndex() {
	const sorted = [...posts].sort((a, b) => b.date.localeCompare(a.date));

	return (
		<div>
			<PromptLine path="~/blog" command="ls -la" />
			<h1 className="sr-only">Blog</h1>
			<p className="mt-1 text-neutral-500">total {sorted.length}</p>

			<ul className="mt-1 space-y-3 sm:space-y-1.5">
				{sorted.map((post) => (
					<li
						key={post.slug}
						className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-3 sm:grid-cols-[auto_5ch_auto_minmax(0,1fr)]"
					>
						<span className="hidden whitespace-pre text-neutral-600 sm:inline">-rw-r--r--  1 dawid  staff</span>
						<span className="hidden text-right text-neutral-500 sm:inline">{humanSize(postSize(post))}</span>
						<span className="whitespace-pre text-neutral-500">{lsDate(post.date)}</span>
						<Link href={`${BASE}/blog/${post.slug}`} className={`${link} justify-self-start break-all`}>
							{post.slug}.md
						</Link>
						<p className="col-start-2 text-neutral-400 sm:col-start-4">
							<span className="text-neutral-600"># </span>
							{post.title}
							<span className="text-neutral-600"> · {readingMinutes(post)} min</span>
						</p>
					</li>
				))}
			</ul>

			<PromptLine path="~/blog" command="cat README" className="mt-8" />
			<p className="mt-1 max-w-prose text-neutral-500">
				Long-form notes on storefront performance, caching and forward deployed work. Every post here is
				placeholder copy for this prototype.
			</p>
		</div>
	);
}
