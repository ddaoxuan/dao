import type { Metadata } from "next";

import { PROFILE, SOCIAL } from "../_data/profile";
import { INDEXED, SITE_URL, absolute, href, markdownHref } from "./site";

/** The site's name, in og:site_name, the title template and JSON-LD. */
export const SITE_NAME = PROFILE.name;
/** The home page's title and description: who, then what. */
export const HOME_TITLE = `${PROFILE.name} · ${PROFILE.role} at ${PROFILE.company}`;
export const HOME_DESCRIPTION = `${PROFILE.lead} ${PROFILE.tagline}`;
/** The copy is British English. */
export const LOCALE = "en_GB";

const X_HANDLE = SOCIAL.find((link) => link.label === "X")?.handle;

/** Whole-site metadata, set once in the showcase layout. Every page adds its own with pageMetadata(). */
export const SITE_METADATA: Metadata = {
	metadataBase: new URL(SITE_URL),
	title: { default: HOME_TITLE, template: `%s · ${SITE_NAME}` },
	description: HOME_DESCRIPTION,
	applicationName: SITE_NAME,
	authors: [{ name: PROFILE.name, url: absolute("/about") }],
	creator: PROFILE.name,
	robots: INDEXED
		? { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 }
		: { index: false, follow: false },
};

type PageMeta = {
	/** The page's own title; the layout's template adds the site name. */
	title: string;
	description: string;
	/** The page's path below the showcase: "" for home, "/about", "/dump/<slug>". */
	path: string;
	/** Use the title as it is, without the template (the home page). */
	absoluteTitle?: boolean;
	type?: "website" | "profile" | "article";
	/** For notes (og:type article): ISO date and tags. */
	published?: string;
	tags?: string[];
};

/**
 * A page's metadata, complete: title, description, canonical URL, its Markdown twin, Open Graph and X.
 * Next.js merges metadata shallowly, so each page sets openGraph and twitter whole rather than inheriting
 * half of them from the layout. Images come from each segment's opengraph-image, and X reuses them.
 */
export function pageMetadata({ title, description, path, absoluteTitle, type = "website", published, tags }: PageMeta): Metadata {
	const url = href(path);
	const shared = { siteName: SITE_NAME, locale: LOCALE, url, title, description };
	const openGraph: Metadata["openGraph"] =
		type === "article"
			? { ...shared, type, publishedTime: published, authors: [absolute("/about")], tags }
			: { ...shared, type };
	return {
		title: absoluteTitle ? { absolute: title } : title,
		description,
		alternates: { canonical: url, types: { "text/markdown": markdownHref(path) } },
		openGraph,
		twitter: { card: "summary_large_image", site: X_HANDLE, creator: X_HANDLE, title, description },
	};
}
