import Image from "next/image";
import Link from "next/link";

import { formatDate, readingTime, type Post } from "../_data/posts";
import type { PhotoSlot } from "../_data/photos";
import { profile, slots } from "../_data/profile";
import { Container, Fill, path } from "./ui";

/** Date and reading time, set apart by space rather than dots. */
export function PostMeta({ post }: { post: Post }) {
	return (
		<p className="meta">
			<time className="figure" dateTime={post.date}>
				{formatDate(post.date)}
			</time>
			<span className="figure">{readingTime(post)} min read</span>
		</p>
	);
}

/** The writing: each essay with its generated cover. */
export function EssayList({ posts, headingLevel = 3 }: { posts: Post[]; headingLevel?: 2 | 3 }) {
	const Heading = headingLevel === 2 ? "h2" : "h3";
	return (
		<ol className="essays">
			{posts.map((post) => (
				<li key={post.slug}>
					<Link href={path(`/blog/${post.slug}`)} className="essay">
						<Image
							src={path(`/blog/${post.slug}/cover`)}
							alt=""
							width={1200}
							height={630}
							unoptimized
							className="essay__cover"
						/>
						<span className="essay__text">
							<Heading className="essay__title">{post.title}</Heading>
							<span className="essay__summary">{post.summary}</span>
							<span className="essay__meta">
								<time className="figure" dateTime={post.date}>
									{formatDate(post.date)}
								</time>
								<span className="figure">{readingTime(post)} min read</span>
							</span>
						</span>
					</Link>
				</li>
			))}
		</ol>
	);
}

/** A photo the owner adds later. Until then: a quiet dashed frame that says so. */
export function Photo({ slot, sizes }: { slot: PhotoSlot; sizes: string }) {
	return (
		<figure className="photo">
			<div className="photo__frame" data-slot={slot.id} data-alt={slot.wanted} style={{ aspectRatio: slot.aspect }}>
				{slot.src || slot.standin ? (
					<Image
						src={slot.src ?? slot.standin!.src}
						alt={slot.src ? slot.alt : slot.standin!.alt}
						fill
						sizes={sizes}
					/>
				) : (
					<span className="photo__standin">{slot.caption} photo to come</span>
				)}
			</div>
			{slot.src || slot.standin ? <figcaption>{slot.caption}</figcaption> : null}
		</figure>
	);
}

/** X, LinkedIn, GitHub and the email blank. */
export function Contact() {
	return (
		<section id="contact" aria-labelledby="contact-heading" className="section">
			<Container>
				<h2 id="contact-heading">Contact</h2>
				<ul className="links">
					{profile.links.map((link) => (
						<li key={link.label}>
							<a href={link.href} target="_blank" rel="noopener noreferrer">
								<span className="links__name">{link.label}</span>
								<span className="links__url figure">{link.href.replace(/^https:\/\//, "").replace(/\?.*$/, "")}</span>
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
