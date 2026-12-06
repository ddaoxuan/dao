import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { focusRing } from "../_components/focus";
import { PageHeader } from "../_components/page-header";
import { posts, readingMinutes } from "../_data/posts";
import { BASE_PATH, formatDate } from "../_data/site";

export const metadata: Metadata = { title: "Blog" };

export default function BlogIndex() {
	return (
		<>
			<PageHeader eyebrow={`blog · ${posts.length} posts`} title="Writing from the field">
				Longer write-ups on storefront performance, caching and the work of a forward deployed
				engineer. Sample posts for this prototype.
			</PageHeader>
			<ol className="flex flex-col gap-3">
				{posts.map((post, i) => (
					<li
						key={post.slug}
						className="fde-rise"
						style={{ "--fde-i": i } as React.CSSProperties}
					>
						<Link
							href={`${BASE_PATH}/blog/${post.slug}`}
							className={`fde-card group grid gap-3 rounded-xl border border-white/[0.08] p-5 transition-colors hover:border-white/[0.18] sm:grid-cols-[8.5rem_1fr_auto] sm:gap-6 ${focusRing}`}
						>
							<div className="flex items-center gap-3 font-mono text-[12px] text-neutral-500 sm:flex-col sm:items-start sm:gap-1">
								<time dateTime={post.date}>{formatDate(post.date)}</time>
								<span>{readingMinutes(post)} min read</span>
							</div>
							<div className="min-w-0">
								<h2 className="text-lg font-medium text-white group-hover:underline group-hover:decoration-white/30 group-hover:underline-offset-4">
									{post.title}
								</h2>
								<p className="mt-1.5 text-sm text-neutral-400">{post.summary}</p>
								<ul className="mt-3 flex flex-wrap gap-1.5">
									{post.tags.map((tag) => (
										<li
											key={tag}
											className="rounded-full border border-white/10 px-2 py-0.5 font-mono text-[11px] text-neutral-400"
										>
											{tag}
										</li>
									))}
								</ul>
							</div>
							<ArrowUpRight
								aria-hidden="true"
								className="hidden size-4 text-neutral-600 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white sm:block"
							/>
						</Link>
					</li>
				))}
			</ol>
		</>
	);
}
