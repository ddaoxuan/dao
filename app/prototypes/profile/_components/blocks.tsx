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

/** The writing, newest first, in a corner-ticked frame: title, one line, date. */
export function EssayList({ posts }: { posts: Post[] }) {
	return (
		<div className="ticks">
			<ol className="rows">
				{posts.map((post) => (
					<li key={post.slug}>
						<div className="row__main">
							<h3>
								<Link href={path(`/blog/${post.slug}`)}>{post.title}</Link>
							</h3>
							<p>{post.summary}</p>
						</div>
						<time className="row__side" dateTime={post.date}>
							{formatDate(post.date)}
						</time>
					</li>
				))}
			</ol>
		</div>
	);
}

const display = (href: string) => href.replace(/^https:\/\//, "").replace(/\?.*$/, "");

/** X, LinkedIn, GitHub and the email blank. */
export function Contact() {
	return (
		<section id="contact" aria-labelledby="contact-heading" className="section">
			<Container>
				<h2 id="contact-heading">Contact</h2>
				<ul className="rows links">
					{profile.links.map((link) => (
						<li key={link.label}>
							<span className="row__main">
								<a href={link.href} target="_blank" rel="noopener noreferrer">
									{link.label}
								</a>
							</span>
							<span className="row__side">{display(link.href)}</span>
						</li>
					))}
					<li>
						<span className="row__main">
							<Fill name="email">{slots.email}</Fill>
						</span>
					</li>
				</ul>
			</Container>
		</section>
	);
}
