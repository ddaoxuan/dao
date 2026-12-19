import { describe, expect, it } from "vitest";

import {
	adjacentPermalinks,
	DUMP,
	dumpBySlug,
	KIND_LABEL,
	feedOrder,
	permalinkEntries,
	readingMinutes,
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
	it("holds only the Speed Insights entry", () => {
		expect(DUMP).toHaveLength(1);
		expect(DUMP[0]).toMatchObject({
			slug: "speed-insights-behind-reverse-proxy",
			date: "2026-11-19",
			kind: "note",
			permalink: false,
			external: {
				href: "https://vercel.com/kb/fde/speed-insights-behind-reverse-proxy",
				site: "vercel.com",
				series: "FDE Field Notes",
			},
		});
	});

	it("is sorted newest first", () => {
		const dates = DUMP.map((entry) => entry.date);
		expect([...dates].sort().reverse()).toEqual(dates);
	});

	it("has unique slugs", () => {
		expect(new Set(DUMP.map((entry) => entry.slug)).size).toBe(DUMP.length);
	});

	it("contains no em or en dashes in any copy", () => {
		for (const entry of DUMP) {
			for (const text of copyStrings(entry)) {
				expect(BANNED_DASHES.test(text), `${entry.slug}: ${text}`).toBe(false);
			}
		}
	});

	it("labels every kind", () => {
		for (const entry of DUMP) expect(KIND_LABEL[entry.kind]).toBeTruthy();
	});
});

describe("helpers", () => {
	it("finds entries by slug", () => {
		expect(dumpBySlug("speed-insights-behind-reverse-proxy")).toBe(DUMP[0]);
		expect(dumpBySlug("nope")).toBeUndefined();
	});

	it("puts the published entry first in the feed and links it out", () => {
		const entries = feedOrder();
		expect(entries).toHaveLength(1);
		expect(entries[0].external?.href).toBe("https://vercel.com/kb/fde/speed-insights-behind-reverse-proxy");
		expect(entries[0].permalink).toBe(false);
	});

	it("has no permalink entries while only external entries exist", () => {
		expect(permalinkEntries()).toEqual([]);
	});

	it("returns null neighbours for non-permalink and unknown slugs", () => {
		expect(adjacentPermalinks("speed-insights-behind-reverse-proxy")).toEqual({ newer: null, older: null });
		expect(adjacentPermalinks("nope")).toEqual({ newer: null, older: null });
	});

	it("readingMinutes is at least 1 and rounds up at 220 words per minute", () => {
		expect(readingMinutes({ body: [] })).toBe(1);
		expect(readingMinutes({ body: [{ type: "p", text: Array(250).fill("word").join(" ") }] })).toBe(2);
		for (const entry of DUMP) expect(readingMinutes(entry)).toBeGreaterThanOrEqual(1);
	});
});
