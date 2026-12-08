import { describe, expect, it } from "vitest";

import {
	adjacentPermalinks,
	DUMP,
	dumpBySlug,
	KIND_LABEL,
	feedOrder,
	permalinkEntries,
	readingMinutes,
	wordCount,
} from "./dump";
import type { DumpEntry } from "./dump-types";

const BANNED_DASHES = /[–—]/;

function copyStrings(entry: DumpEntry): string[] {
	const strings = [entry.slug, entry.title, entry.summary ?? "", ...entry.tags];
	if (entry.link) strings.push(entry.link.href, entry.link.label);
	for (const block of entry.body) {
		if (block.type === "ul" || block.type === "ol") strings.push(...block.items);
		else if (block.type === "code") strings.push(block.code, block.filename ?? "");
		else strings.push(block.text);
	}
	return strings;
}

describe("DUMP", () => {
	it("is sorted newest first", () => {
		const dates = DUMP.map((entry) => entry.date);
		expect([...dates].sort().reverse()).toEqual(dates);
	});

	it("has unique slugs", () => {
		expect(new Set(DUMP.map((entry) => entry.slug)).size).toBe(DUMP.length);
	});

	it("gives every permalink entry a summary and at least one h2 with an id", () => {
		for (const entry of permalinkEntries()) {
			expect(entry.summary, entry.slug).toBeTruthy();
			const h2s = entry.body.filter((block) => block.type === "h2");
			expect(h2s.length, entry.slug).toBeGreaterThanOrEqual(1);
			for (const h2 of h2s) expect(h2.type === "h2" && h2.id).toBeTruthy();
		}
	});

	it("keeps short entries short enough to read inline", () => {
		for (const entry of DUMP.filter((e) => !e.permalink && !e.external)) {
			const words = wordCount(entry);
			expect(words, entry.slug).toBeGreaterThanOrEqual(40);
			expect(words, entry.slug).toBeLessThanOrEqual(110);
		}
	});

	it("contains no em or en dashes in any copy", () => {
		for (const entry of DUMP) {
			for (const text of copyStrings(entry)) {
				expect(BANNED_DASHES.test(text), `${entry.slug}: ${text}`).toBe(false);
			}
		}
	});

	it("gives link entries an https href", () => {
		const links = DUMP.filter((entry) => entry.kind === "link");
		expect(links.length).toBeGreaterThan(0);
		for (const entry of links) {
			expect(entry.link?.href.startsWith("https://"), entry.slug).toBe(true);
		}
	});

	it("labels every kind", () => {
		for (const entry of DUMP) expect(KIND_LABEL[entry.kind]).toBeTruthy();
	});
});

describe("helpers", () => {
	it("finds entries by slug", () => {
		expect(dumpBySlug(DUMP[0].slug)).toBe(DUMP[0]);
		expect(dumpBySlug("nope")).toBeUndefined();
	});

	it("puts the real, published entry first in the feed and links it out", () => {
		const [first] = feedOrder();
		expect(first.external?.href).toMatch(/^https:\/\/vercel\.com\//);
		expect(first.permalink).toBe(false);
		expect(feedOrder()).toHaveLength(DUMP.length);
	});

	it("lists only permalink entries, newest first", () => {
		const entries = permalinkEntries();
		expect(entries.every((entry) => entry.permalink)).toBe(true);
		const dates = entries.map((entry) => entry.date);
		expect([...dates].sort().reverse()).toEqual(dates);
	});

	it("adjacentPermalinks skips short entries", () => {
		const shortSlugs = new Set(DUMP.filter((e) => !e.permalink).map((e) => e.slug));
		for (const entry of permalinkEntries()) {
			const { newer, older } = adjacentPermalinks(entry.slug);
			if (newer) expect(shortSlugs.has(newer.slug)).toBe(false);
			if (older) expect(shortSlugs.has(older.slug)).toBe(false);
		}
		// The CWV note sits below short entries in DUMP but its newer permalink neighbour is the factory note.
		expect(adjacentPermalinks("fixing-core-web-vitals-on-product-pages").newer?.slug).toBe(
			"what-a-software-factory-is",
		);
		expect(adjacentPermalinks("what-a-software-factory-is").newer).toBeNull();
		expect(adjacentPermalinks("moving-a-storefront-to-vercel").older).toBeNull();
		expect(adjacentPermalinks("til-revalidatetag-hits-every-fetch")).toEqual({ newer: null, older: null });
	});

	it("readingMinutes is at least 1", () => {
		expect(readingMinutes({ body: [] })).toBe(1);
		for (const entry of DUMP) expect(readingMinutes(entry)).toBeGreaterThanOrEqual(1);
	});
});
