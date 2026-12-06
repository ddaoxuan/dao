import Link from "next/link";

import type { Area } from "../_data/expertise";
import type { FaqItem } from "../_data/faq";
import { formatDate, readingTime, type Post } from "../_data/posts";
import { profile, TODO } from "../_data/profile";
import { Copy, path, Todo } from "./ui";

export function AreaCard({ area }: { area: Area }) {
	return (
		<article className="rounded-xl border border-(--pf-border) bg-(--pf-surface) p-5 sm:p-6">
			<h3 className="text-lg font-semibold tracking-tight">{area.name}</h3>
			<p className="mt-2">{area.summary}</p>
			<ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm text-(--pf-muted)">
				{area.depth.map((item) => (
					<li key={item}>{item}</li>
				))}
			</ul>
		</article>
	);
}

export function FaqList({ items }: { items: FaqItem[] }) {
	return (
		<dl className="divide-y divide-(--pf-border) border-y border-(--pf-border)">
			{items.map((item) => (
				<div key={item.question} className="py-5">
					<dt className="font-semibold">{item.question}</dt>
					<dd className="mt-2 text-(--pf-muted)">
						<Copy text={item.answer} />
					</dd>
				</div>
			))}
		</dl>
	);
}

export function PostList({ posts, headingLevel = 3 }: { posts: Post[]; headingLevel?: 2 | 3 }) {
	const Heading = headingLevel === 2 ? "h2" : "h3";
	return (
		<ul className="divide-y divide-(--pf-border) border-y border-(--pf-border)">
			{posts.map((post) => (
				<li key={post.slug} className="py-5">
					<article>
						<Heading className="text-lg font-semibold tracking-tight">
							<Link
								href={path(`/blog/${post.slug}`)}
								className="hover:text-(--pf-accent) hover:underline hover:underline-offset-4"
							>
								{post.title}
							</Link>
						</Heading>
						<p className="mt-1 text-sm text-(--pf-muted)">
							<time dateTime={post.date}>{formatDate(post.date)}</time> ·{" "}
							{readingTime(post)} min read
						</p>
						<p className="mt-2 text-(--pf-muted)">{post.summary}</p>
					</article>
				</li>
			))}
		</ul>
	);
}

/** Simple list of things that are still placeholders (work, talks, open source). */
export function TodoList({ items }: { items: string[] }) {
	return (
		<ul className="grid gap-4 sm:grid-cols-2">
			{items.map((item) => (
				<li key={item} className="rounded-xl border border-dashed border-(--pf-todo-border) p-5">
					<Todo>{item}</Todo>
				</li>
			))}
		</ul>
	);
}

/** Quiet contact line: social profiles plus an email placeholder. */
export function SayHello() {
	return (
		<ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
			{profile.links.map((link) => (
				<li key={link.label}>
					<a
						href={link.href}
						target="_blank"
						rel="noopener noreferrer"
						className="inline-flex min-h-11 items-center font-medium text-(--pf-accent) underline decoration-1 underline-offset-4 hover:decoration-2"
					>
						{link.label}
					</a>
				</li>
			))}
			<li>
				<Todo>{TODO.email}</Todo>
			</li>
		</ul>
	);
}
