import { describe, expect, it } from "vitest";

import { HOME_TITLE, SITE_METADATA, pageMetadata } from "./metadata";
import { BASE, INDEXED, SITE_URL } from "./site";

describe("site metadata", () => {
	it("sets the base URL, the title template and the robots switch", () => {
		expect(SITE_METADATA.metadataBase?.toString()).toBe(`${SITE_URL}/`);
		expect(SITE_METADATA.title).toEqual({ default: HOME_TITLE, template: "%s · Dawid Dao Xuan" });
		expect(SITE_METADATA.robots).toMatchObject({ index: INDEXED, follow: INDEXED });
	});

	it("keeps the prototype out of search", () => {
		expect(INDEXED).toBe(false);
	});
});

describe("pageMetadata", () => {
	const about = pageMetadata({ title: "About", description: "Bio.", path: "/about", type: "profile" });

	it("gives a canonical URL and the Markdown twin", () => {
		expect(about.alternates).toEqual({ canonical: `${BASE}/about`, types: { "text/markdown": `${BASE}/md/about` } });
	});

	it("sets Open Graph and X whole, so nothing is inherited from the layout", () => {
		expect(about.openGraph).toMatchObject({
			type: "profile",
			siteName: "Dawid Dao Xuan",
			locale: "en_GB",
			url: `${BASE}/about`,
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
		expect(note.alternates?.canonical).toBe(`${BASE}/dump/a-note`);
	});

	it("never sets images: each segment's opengraph-image supplies them, and X reuses them", () => {
		expect(about.openGraph).not.toHaveProperty("images");
		expect(about.twitter).not.toHaveProperty("images");
	});
});
