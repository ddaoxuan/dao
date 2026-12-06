import Link from "next/link";

import { formatDate, readingTime, type Post } from "../_data/posts";
import { profile, slots } from "../_data/profile";
import { Container, Fill, path } from "./ui";

/** Date and reading time, set apart by space rather than dots. */
export function PostMeta({ post }: { post: Post }) {
	return (
		<p className="meta">
			<time dateTime={post.date}>{formatDate(post.date)}</time>
			<span>{readingTime(post)} min read</span>
		</p>
	);
}

/**
 * The writing as a numbered index, newest first; the lead row is set larger.
 * On /blog (`full`) titles are the page's section heads and carry their summary.
 */
export function EssayIndex({ posts, full = false }: { posts: Post[]; full?: boolean }) {
	const Heading = full ? "h2" : "h3";
	return (
		<ol className={full ? "index index--full" : "index"}>
			{posts.map((post) => (
				<li key={post.slug}>
					<Heading>
						<Link href={path(`/blog/${post.slug}`)}>{post.title}</Link>
					</Heading>
					<p className="meta">
						<time dateTime={post.date}>{formatDate(post.date)}</time>
					</p>
					{full ? <p className="index__summary">{post.summary}</p> : null}
				</li>
			))}
		</ol>
	);
}

/** The close: how to reach him, on a darker band. Email stays a quiet blank. */
export function SayHello() {
	return (
		<section id="contact" aria-labelledby="contact-heading" className="band-paper">
			<Container className="cols">
				<div className="head">
					<h2 id="contact-heading">Say hello</h2>
					<p className="lead">Happy to talk Next.js, performance and commerce.</p>
				</div>
				<ul className="reach">
					{profile.links.map((link) => (
						<li key={link.label}>
							<a href={link.href} target="_blank" rel="noopener noreferrer">
								{link.label}
							</a>
						</li>
					))}
					<li>
						<Fill name="email">{slots.email}</Fill>
					</li>
				</ul>
			</Container>
		</section>
	);
}
