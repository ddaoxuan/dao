export const BASE = "/prototypes/showcase";
export const SITE_URL = "https://www.daoxuan.dev";

/**
 * Whether search engines may index the showcase. It stays false while the showcase is a prototype.
 * Promotion is this one line. It drives the robots meta tag on every page, X-Robots-Tag on the
 * Markdown twins and llms.txt, and the Sitemap line in robots.txt. See docs/decisions/indexing.md.
 */
export const INDEXED = false;

/** A showcase path, e.g. href("/dump#latest"). */
export function href(path = ""): string {
	return `${BASE}${path}`;
}

export function absolute(path: string): string {
	return `${SITE_URL}${BASE}${path}`;
}

/** The Markdown twin of a page path ("" is home), served at /md/… for agents. */
export function markdownHref(path = ""): string {
	return `${BASE}/md${path}`;
}
