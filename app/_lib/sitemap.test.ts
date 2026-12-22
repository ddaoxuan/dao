import { describe, expect, it } from "vitest";

import { markdownRoutes } from "./markdown";
import { SITE_URL, absolute } from "./site";
import { sitemapEntries } from "./sitemap";

describe("sitemap", () => {
	const urls = sitemapEntries().map((item) => item.url);

	it("lists every page once, absolute, and only pages", () => {
		expect(new Set(urls).size).toBe(urls.length);
		for (const url of urls) expect(url === SITE_URL || url.startsWith(`${SITE_URL}/`), url).toBe(true);
		expect(new Set(urls)).toEqual(
			new Set(markdownRoutes().map((segments) => absolute(segments.length ? `/${segments.join("/")}` : ""))),
		);
		expect(urls.some((url) => url.includes("/md"))).toBe(false);
	});
});
