import type { Metadata } from "next";

import type { FaqItem } from "./faq";
import type { Post } from "./posts";
import { absoluteUrl, BASE_PATH, knowsAbout, profile, sameAs } from "./profile";

const isTodo = (text: string) => text.startsWith("TODO");

export function pageMetadata({
	title,
	description,
	path,
	type = "website",
	publishedTime,
}: {
	title: string;
	description: string;
	/** Path under the prototype base, e.g. "/blog". */
	path: string;
	type?: "website" | "article" | "profile";
	publishedTime?: string;
}): Metadata {
	const url = `${BASE_PATH}${path}`;
	const ogType =
		type === "article"
			? { type: "article" as const, publishedTime, authors: [absoluteUrl("/about")] }
			: { type };
	return {
		title: { absolute: title },
		description,
		alternates: { canonical: url },
		openGraph: {
			title,
			description,
			url,
			siteName: profile.name,
			locale: "en_GB",
			...ogType,
		},
		twitter: { card: "summary_large_image", title, description },
	};
}

const personId = `${absoluteUrl()}#person`;
const websiteId = `${absoluteUrl()}#website`;

const personRef = { "@type": "Person", "@id": personId, name: profile.name, url: absoluteUrl("/about") };

export function personSchema() {
	return {
		"@context": "https://schema.org",
		"@type": "Person",
		"@id": personId,
		name: profile.name,
		jobTitle: profile.role,
		description: `${profile.role} at ${profile.employer.name}. ${profile.experience}.`,
		url: absoluteUrl("/about"),
		worksFor: {
			"@type": "Organization",
			name: profile.employer.name,
			url: profile.employer.url,
		},
		address: {
			"@type": "PostalAddress",
			addressLocality: profile.location.city,
			addressCountry: profile.location.country,
		},
		knowsAbout,
		sameAs,
	};
}

export function websiteSchema() {
	return {
		"@context": "https://schema.org",
		"@type": "WebSite",
		"@id": websiteId,
		name: profile.name,
		url: absoluteUrl(),
		inLanguage: "en-GB",
		author: { "@id": personId },
	};
}

/** About page: a ProfilePage whose main entity is the Person. */
export function profilePageSchema() {
	return {
		"@context": "https://schema.org",
		"@type": "ProfilePage",
		url: absoluteUrl("/about"),
		isPartOf: { "@id": websiteId },
		mainEntity: personSchema(),
	};
}

/** FAQPage. Placeholder answers are left out so no TODO reaches search engines. */
export function faqSchema(items: FaqItem[]) {
	return {
		"@context": "https://schema.org",
		"@type": "FAQPage",
		mainEntity: items
			.filter((item) => !isTodo(item.answer))
			.map((item) => ({
				"@type": "Question",
				name: item.question,
				acceptedAnswer: { "@type": "Answer", text: item.answer },
			})),
	};
}

export function blogSchema(posts: Post[], description: string) {
	return {
		"@context": "https://schema.org",
		"@type": "Blog",
		name: `${profile.name}: writing`,
		description,
		url: absoluteUrl("/blog"),
		isPartOf: { "@id": websiteId },
		author: personRef,
		blogPost: posts.map((post) => ({
			"@type": "BlogPosting",
			headline: post.title,
			url: absoluteUrl(`/blog/${post.slug}`),
			datePublished: post.date,
		})),
	};
}

export function blogPostingSchema(post: Post) {
	const url = absoluteUrl(`/blog/${post.slug}`);
	return {
		"@context": "https://schema.org",
		"@type": "BlogPosting",
		headline: post.title,
		description: post.summary,
		datePublished: post.date,
		dateModified: post.date,
		url,
		mainEntityOfPage: url,
		image: `${url}/opengraph-image`,
		keywords: post.tags.join(", "),
		author: personRef,
		publisher: personRef,
		isPartOf: { "@id": websiteId },
		inLanguage: "en-GB",
	};
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
	return {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: items.map((item, index) => ({
			"@type": "ListItem",
			position: index + 1,
			name: item.name,
			item: absoluteUrl(item.path),
		})),
	};
}
