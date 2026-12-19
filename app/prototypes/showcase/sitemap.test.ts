import { describe, expect, it } from "vitest";

import robots from "../../robots";
import { permalinkEntries } from "./_data/dump";
import { ENTRIES } from "./_data/entries";
import { markdownRoutes } from "./_lib/markdown";
import { INDEXED, SITE_URL, absolute } from "./_lib/site";
import sitemap, { sitemapEntries } from "./sitemap";

describe("sitemap", () => {
	const urls = sitemapEntries().map((item) => item.url);

	it("lists nothing while the showcase is noindex", () => {
		expect(sitemap()).toEqual(INDEXED ? sitemapEntries() : []);
	});

	it("lists every page once, absolute, and only pages", () => {
		expect(new Set(urls).size).toBe(urls.length);
		for (const url of urls) expect(url.startsWith(`${SITE_URL}/`)).toBe(true);
		// Every page has a Markdown twin; the sitemap holds the pages, never the twins.
		expect(new Set(urls)).toEqual(new Set(markdownRoutes().map((segments) => absolute(segments.length ? `/${segments.join("/")}` : ""))));
		expect(urls.length).toBe(4 + ENTRIES.length + permalinkEntries().length);
		expect(urls.some((url) => url.includes("/md"))).toBe(false);
	});

	it("dates notes with the date they carry", () => {
		for (const entry of permalinkEntries()) {
			expect(sitemapEntries().find((item) => item.url === absolute(`/dump/${entry.slug}`))?.lastModified).toBe(entry.date);
		}
	});
});

describe("robots.txt", () => {
	it("lets everything be crawled, so crawlers can read the noindex", () => {
		expect(robots().rules).toEqual([{ userAgent: "*", allow: "/" }]);
	});

	it("names the sitemap only once the showcase is indexed", () => {
		expect(robots().sitemap).toBe(INDEXED ? absolute("/sitemap.xml") : undefined);
	});
});
