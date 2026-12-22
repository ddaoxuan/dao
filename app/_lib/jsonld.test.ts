import { describe, expect, it } from "vitest";

import { permalinkEntries } from "../_data/dump";
import { ENTRIES } from "../_data/entries";
import { PERSON_ID, WEBSITE_ID, aboutLd, dumpLd, entryLd, homeLd, noteLd, projectsLd } from "./jsonld";

type Node = Record<string, unknown>;

const CAPITALISED_PLACE_NAMES = /Siemianowice|Śląsk|London/;

const pages: [string, Node][] = [
	["home", homeLd()],
	["about", aboutLd()],
	["projects", projectsLd(ENTRIES)],
	["dump", dumpLd()],
	...ENTRIES.map((entry): [string, Node] => [`project ${entry.slug}`, entryLd(entry)]),
	...permalinkEntries().map((entry): [string, Node] => [`note ${entry.slug}`, noteLd(entry)]),
];

function keys(value: unknown): string[] {
	if (Array.isArray(value)) return value.flatMap(keys);
	if (value && typeof value === "object") return Object.entries(value).flatMap(([key, inner]) => [key, ...keys(inner)]);
	return [];
}

describe("JSON-LD", () => {
	it("names no address, place or family anywhere", () => {
		for (const [name, ld] of pages) {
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
				expect(all, `${name}: key ${banned}`).not.toContain(banned);
			}
			expect(JSON.stringify(ld), name).not.toMatch(CAPITALISED_PLACE_NAMES);
			expect(JSON.stringify(ld), name).not.toMatch(/cousin|family|partner/i);
		}
	});

	it("is one schema.org graph with the site and the same person, and every URL is absolute", () => {
		for (const [name, ld] of pages) {
			expect(ld["@context"], name).toBe("https://schema.org");
			const graph = ld["@graph"] as Node[];
			expect(graph.find((node) => node["@type"] === "WebSite")?.["@id"], name).toBe(WEBSITE_ID);
			const person = graph.find((node) => node["@type"] === "Person");
			expect(person?.["@id"], name).toBe(PERSON_ID);
			const sameAs = person?.sameAs as string[];
			expect(sameAs.length, `${name}: sameAs`).toBeGreaterThan(0);
			for (const url of sameAs) {
				expect(url, `${name}: sameAs ${url}`).toMatch(/^https:\/\/[^/]/);
				expect(new URL(url).host, `${name}: sameAs ${url}`).not.toBe("");
			}
			const urls =
				JSON.stringify(ld).match(/"(?:url|@id|item|mainEntityOfPage|image|codeRepository)":"([^"]+)"/g) ?? [];
			expect(urls.length, name).toBeGreaterThan(0);
			for (const url of urls) expect(url, `${name}: ${url}`).toMatch(/":"https:\/\//);
		}
	});
});
