import { describe, expect, it } from "vitest";

import { HOME_TITLE, SITE_METADATA, pageMetadata } from "./metadata";
import { SITE_URL } from "./site";

describe("site metadata", () => {
	it("sets the base URL and the title template", () => {
		expect(SITE_METADATA.metadataBase?.toString()).toBe(`${SITE_URL}/`);
		expect(SITE_METADATA.title).toEqual({ default: HOME_TITLE, template: "%s · Dawid Dao Xuan" });
	});

	it("lets search engines index the site, with large image previews", () => {
		expect(SITE_METADATA.robots).toEqual({
			index: true,
			follow: true,
			"max-image-preview": "large",
			"max-snippet": -1,
			"max-video-preview": -1,
		});
	});
});

describe("pageMetadata", () => {
	const about = pageMetadata({ title: "About", description: "Bio.", path: "/about", type: "profile" });

	it("gives a canonical URL and the Markdown twin", () => {
		expect(about.alternates).toEqual({ canonical: "/about", types: { "text/markdown": "/md/about" } });
	});

	it("gives home the root URL, not an empty one", () => {
		const home = pageMetadata({ title: HOME_TITLE, description: "x", path: "" });
		expect(home.alternates).toEqual({ canonical: "/", types: { "text/markdown": "/md" } });
		expect(home.openGraph).toMatchObject({ url: "/" });
	});

	it("sets Open Graph and X whole, so nothing is inherited from the layout", () => {
		expect(about.openGraph).toMatchObject({
			type: "profile",
			siteName: "Dawid Dao Xuan",
			locale: "en_GB",
			url: "/about",
			title: "About",
			description: "Bio.",
		});
		expect(about.twitter).toEqual({
			card: "summary",
			site: "@dawiddaoxuan",
			creator: "@dawiddaoxuan",
			title: "About",
			description: "Bio.",
		});
	});

	it("leaves the title to the template, except where asked", () => {
		expect(about.title).toBe("About");
		expect(pageMetadata({ title: HOME_TITLE, absoluteTitle: true, description: "x", path: "" }).title).toEqual({
			absolute: HOME_TITLE,
		});
	});

	it("dates and tags a note as an article", () => {
		const note = pageMetadata({
			title: "A note",
			description: "x",
			path: "/dump/a-note",
			type: "article",
			published: "2026-11-20",
			tags: ["Next.js"],
		});
		expect(note.openGraph).toMatchObject({ type: "article", publishedTime: "2026-11-20", tags: ["Next.js"] });
		expect(note.alternates?.canonical).toBe("/dump/a-note");
	});

	it("never sets images: each segment's opengraph-image supplies them, and X reuses them", () => {
		expect(about.openGraph).not.toHaveProperty("images");
		expect(about.twitter).not.toHaveProperty("images");
	});
});
