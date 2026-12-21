export const BASE = "";
export const SITE_URL = "https://www.daoxuan.dev";

export const INDEXED = true;

/** A site path, e.g. href("/dump#latest"). Home is "/": an empty href would point at the current page. */
export function href(path = ""): string {
	return `${BASE}${path}` || "/";
}

export function absolute(path: string): string {
	return `${SITE_URL}${BASE}${path}`;
}

/** The Markdown twin of a page path ("" is home), served at /md/… for agents. */
export function markdownHref(path = ""): string {
	return `${BASE}/md${path}`;
}
