export const BASE = "/prototypes/showcase";
export const SITE_URL = "https://www.daoxuan.dev";

/** A showcase path, e.g. href("/dump#latest"). */
export function href(path = ""): string {
	return `${BASE}${path}`;
}

export function absolute(path: string): string {
	return `${SITE_URL}${BASE}${path}`;
}
