import { describe, expect, it } from "vitest";

import { permalinkEntries } from "../_data/dump";
import { ENTRIES, entryBySlug, entryPath } from "../_data/entries";
import { SAME_AS } from "../_data/profile";
import { PERSON_ID, WEBSITE_ID, aboutLd, dumpLd, entryLd, homeLd, noteLd, projectsLd } from "./jsonld";
import { absolute } from "./site";

type Node = Record<string, unknown>;
const nodes = (ld: Node) => ld["@graph"] as Node[];
const ofType = (ld: Node, type: string) => nodes(ld).find((node) => node["@type"] === type);

const pages: [string, Node][] = [
	["home", homeLd()],
	["about", aboutLd()],
	["projects", projectsLd(ENTRIES)],
	["dump", dumpLd()],
	...ENTRIES.map((entry): [string, Node] => [`project ${entry.slug}`, entryLd(entry)]),
	...permalinkEntries().map((entry): [string, Node] => [`note ${entry.slug}`, noteLd(entry)]),
];

/** Every key anywhere in a JSON value. */
function keys(value: unknown): string[] {
	if (Array.isArray(value)) return value.flatMap(keys);
	if (value && typeof value === "object") return Object.entries(value).flatMap(([key, inner]) => [key, ...keys(inner)]);
	return [];
}

describe("JSON-LD", () => {
	for (const [name, ld] of pages) {
		it(`${name}: one schema.org graph with the site and the same person`, () => {
			expect(ld["@context"]).toBe("https://schema.org");
			expect(ofType(ld, "WebSite")).toMatchObject({ "@id": WEBSITE_ID, url: absolute(""), name: "Dawid Dao Xuan" });
			expect(ofType(ld, "Person")).toMatchObject({
				"@id": PERSON_ID,
				name: "Dawid Dao Xuan",
				description: expect.stringContaining("Forward Deployed Engineer at Vercel"),
				jobTitle: "Forward Deployed Engineer",
				worksFor: { "@type": "Organization", name: "Vercel" },
				sameAs: SAME_AS,
			});
		});

		it(`${name}: no address, place or location anywhere`, () => {
			const all = keys(ld).map((key) => key.toLowerCase());
			for (const banned of [
				"address",
				"location",
				"homelocation",
				"birthplace",
				"nationality",
				"spouse",
				"parent",
				"sibling",
				"relatedto",
			]) {
				expect(all).not.toContain(banned);
			}
			// Case-sensitive for places: the restaurant's own domain, linked from its page, is the only lowercase mention.
			expect(JSON.stringify(ld)).not.toMatch(/Siemianowice|Śląsk|London/);
			expect(JSON.stringify(ld)).not.toMatch(/cousin|family|partner/i);
		});

		it(`${name}: every URL is absolute`, () => {
			const urls =
				JSON.stringify(ld).match(/"(?:url|@id|item|mainEntityOfPage|image|codeRepository)":"([^"]+)"/g) ?? [];
			expect(urls.length).toBeGreaterThan(0);
			for (const url of urls) expect(url, url).toMatch(/":"https:\/\//);
		});
	}

	it("the about page is a ProfilePage about the person", () => {
		expect(ofType(aboutLd(), "ProfilePage")).toMatchObject({
			url: absolute("/about"),
			mainEntity: { "@id": PERSON_ID },
		});
	});

	it("/projects lists every entry in order", () => {
		const page = ofType(projectsLd(ENTRIES), "CollectionPage") as {
			mainEntity: { itemListElement: { position: number; url: string }[] };
		};
		expect(page.mainEntity.itemListElement.map((item) => item.url)).toEqual(
			ENTRIES.map((entry) => absolute(entryPath(entry))),
		);
		expect(page.mainEntity.itemListElement.map((item) => item.position)).toEqual(ENTRIES.map((_, i) => i + 1));
	});

	it("credits Blazity's storefront to Blazity, with him as a contributor", () => {
		const entry = entryBySlug("enterprise-commerce");
		if (!entry) throw new Error("no enterprise-commerce");
		const page = ofType(entryLd(entry), "WebPage") as { about: Node };
		expect(page.about).toMatchObject({
			"@type": "SoftwareSourceCode",
			codeRepository: "https://github.com/Blazity/enterprise-commerce",
			author: { "@type": "Organization", name: "Blazity" },
			contributor: { "@id": PERSON_ID },
		});
	});

	it("his own projects name him as the author", () => {
		const entry = entryBySlug("listedai");
		if (!entry) throw new Error("no listedai");
		expect((ofType(entryLd(entry), "WebPage") as { about: Node }).about).toMatchObject({
			author: { "@id": PERSON_ID },
		});
	});

	it("a role page is about the company and carries what he published there", () => {
		const entry = entryBySlug("vercel");
		if (!entry) throw new Error("no vercel");
		const page = ofType(entryLd(entry), "WebPage") as {
			about: Node;
			hasPart: Node[];
			breadcrumb: { itemListElement: { name: string }[] };
		};
		expect(page.about).toMatchObject({ "@type": "Organization", name: "Vercel" });
		expect(page.hasPart[0]).toMatchObject({
			"@type": "Article",
			datePublished: "2026-11-19",
			publisher: { name: "Vercel" },
		});
		expect(page.breadcrumb.itemListElement.map((step) => step.name)).toEqual([
			"Dawid Dao Xuan",
			"Projects",
			"Forward Deployed Engineer at Vercel",
		]);
	});

	for (const entry of permalinkEntries()) {
		it(`note ${entry.slug} is a dated BlogPosting with a breadcrumb`, () => {
			const ld = noteLd(entry);
			expect(ofType(ld, "BlogPosting")).toMatchObject({
				headline: entry.title,
				description: entry.summary,
				datePublished: entry.date,
				url: absolute(`/dump/${entry.slug}`),
				author: { "@id": PERSON_ID },
				image: absolute(`/dump/${entry.slug}/opengraph-image`),
			});
			expect(ofType(ld, "BreadcrumbList")).toBeTruthy();
		});
	}
});
