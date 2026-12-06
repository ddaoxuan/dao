import Link from "next/link";

import { BASE, type Post, formatDate, pad } from "../content";

/** Numbered list of posts: number, date, title, optional excerpt. */
export function PostList({
	items,
	showExcerpt = true,
}: {
	items: Post[];
	showExcerpt?: boolean;
}) {
	return (
		<ol className="border-t border-neutral-300">
			{items.map((post, i) => (
				<li key={post.slug} className="border-b border-neutral-300">
					<Link
						href={`${BASE}/blog/${post.slug}`}
						className="group grid grid-cols-[2.5rem_1fr] gap-x-4 gap-y-1 py-5 sm:grid-cols-[3rem_7.5rem_1fr]"
					>
						<span className="font-mono text-sm text-[var(--ed-accent)]">
							{pad(i + 1)}
						</span>
						<time
							dateTime={post.date}
							className="col-start-2 font-mono text-xs text-neutral-500 sm:col-start-auto sm:pt-1"
						>
							{formatDate(post.date)}
						</time>
						<span className="col-start-2 min-w-0 sm:col-start-3 sm:row-start-1">
							<span className="block text-xl font-medium leading-tight tracking-tight group-hover:text-[var(--ed-accent)] sm:text-2xl">
								{post.title}
							</span>
							{showExcerpt ? (
								<span className="mt-2 block max-w-prose text-sm text-neutral-600">
									{post.excerpt}
								</span>
							) : null}
						</span>
					</Link>
				</li>
			))}
		</ol>
	);
}
