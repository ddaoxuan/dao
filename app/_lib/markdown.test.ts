import { describe, expect, it } from "vitest";

import { ENTRIES } from "../_data/entries";
import type { WorkEntry } from "../_data/types";
import { blocksToMarkdown, entryMarkdown, llmsFullTxt, llmsTxt, markdownFor, markdownRoutes } from "./markdown";
import { SITE_URL } from "./site";

const MARKDOWN_LINK = /\]\(([^)]+)\)/g;

describe("page markdown", () => {
	it("gives every route one h1 first and only absolute links", () => {
		for (const segments of markdownRoutes()) {
			const route = `/${segments.join("/")}`;
			const markdown = markdownFor(segments) ?? "";
			expect(markdown.startsWith("# "), route).toBe(true);
			expect(markdown.match(/^# /gm), route).toHaveLength(1);
			for (const [, target] of markdown.matchAll(MARKDOWN_LINK))
				expect(target, `${route}: ${target}`).toMatch(/^https:\/\//);
		}
	});

	it("gives a project twin a section only when the entry has something for it, and never 'to come'", () => {
		for (const entry of ENTRIES) {
			const markdown = entryMarkdown(entry);
			const sections: [string, string[] | null][] = [
				["## Context", entry.context],
				["## What I owned", entry.owned],
				["## What I built", entry.built],
				["## Impact", entry.impact],
			];
			for (const [heading, items] of sections) {
				if (items?.length) expect(markdown, `${entry.slug}: ${heading}`).toContain(heading);
				else expect(markdown, `${entry.slug}: ${heading}`).not.toContain(heading);
			}
			if (entry.kind === "work" && entry.published?.length) expect(markdown, entry.slug).toContain("## Published");
			else expect(markdown, entry.slug).not.toContain("## Published");
			expect(markdown, entry.slug).not.toMatch(/to come/i);
		}
	});

	it("sorts a role's published pieces newest first under a trailing ## Published", () => {
		const entry: WorkEntry = {
			kind: "work",
			slug: "example",
			title: "Example",
			company: "Example",
			positions: [{ title: "Engineer", terms: "Full-time", from: "2025-01", to: null }],
			summary: "Summary.",
			facts: [],
			context: ["Context."],
			owned: null,
			built: null,
			impact: ["Impact."],
			stack: null,
			links: [],
			published: [
				{ title: "Older post", href: "https://example.com/older", site: "example.com", date: "2026-01-10" },
				{
					title: "Newer post",
					href: "https://example.com/newer",
					site: "example.com",
					series: "Notes",
					date: "2026-08-05",
				},
			],
			shots: [],
		};
		const markdown = entryMarkdown(entry);
		expect(markdown.indexOf("## Published")).toBeGreaterThan(markdown.indexOf("## Impact"));
		expect(markdown).toContain(
			"## Published\n\n- [Newer post](https://example.com/newer) (Notes, example.com, 2026-08-05)\n- [Older post](https://example.com/older) (example.com, 2026-01-10)",
		);
	});
});

describe("blocksToMarkdown", () => {
	it("renders every block type", () => {
		const markdown = blocksToMarkdown([
			{ type: "h2", text: "Why", id: "why" },
			{ type: "p", text: "Because." },
			{ type: "ul", items: ["a", "b"] },
			{ type: "ol", items: ["one", "two"] },
			{ type: "quote", text: "Quoted." },
			{ type: "code", lang: "ts", filename: "x.ts", code: "const x = 1;" },
		]);
		expect(markdown).toBe(
			"## Why\n\nBecause.\n\n- a\n- b\n\n1. one\n2. two\n\n> Quoted.\n\n`x.ts`\n\n```ts\nconst x = 1;\n```",
		);
	});
});

describe("llms.txt", () => {
	const text = llmsTxt();

	it("follows llmstxt.org: an h1, a quoted summary, then h2 sections of absolute links", () => {
		const lines = text.split("\n");
		expect(lines[0]).toMatch(/^# /);
		expect(lines[2]).toMatch(/^> /);
		expect(text.match(/^# /gm)).toHaveLength(1);
		expect(text.match(/^## /gm)?.length).toBeGreaterThan(0);
		const targets = [...text.matchAll(MARKDOWN_LINK)].map((match) => match[1]);
		expect(targets.length).toBeGreaterThan(0);
		for (const target of targets) expect(target, target).toMatch(/^https:\/\//);
		expect(text).toContain(`${SITE_URL}/llms-full.txt`);
	});

	it("links every page to its Markdown twin", () => {
		for (const segments of markdownRoutes())
			expect(text, segments.join("/")).toContain(`(${SITE_URL}/md${segments.map((s) => `/${s}`).join("")})`);
	});
});

describe("llms-full.txt", () => {
	it("is every page's Markdown, in route order", () => {
		const full = llmsFullTxt();
		const titles = markdownRoutes().map((segments) => markdownFor(segments)?.split("\n")[0]);
		let at = -1;
		for (const title of titles) {
			const next = full.indexOf(`${title}\n`, at + 1);
			expect(next, title).toBeGreaterThan(at);
			at = next;
		}
	});
});
