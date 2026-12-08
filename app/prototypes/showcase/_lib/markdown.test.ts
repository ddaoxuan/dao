import { describe, expect, it } from "vitest";

import { permalinkEntries } from "../_data/dump";
import { ENTRIES, entryName } from "../_data/entries";
import {
	aboutMarkdown,
	blocksToMarkdown,
	dumpEntryMarkdown,
	dumpMarkdown,
	entryMarkdown,
	homeMarkdown,
	projectsMarkdown,
} from "./markdown";
import { BASE, SITE_URL } from "./site";

const MARKDOWN_LINK = /\]\(([^)]+)\)/g;

function expectAbsoluteLinks(markdown: string) {
	const targets = [...markdown.matchAll(MARKDOWN_LINK)].map((match) => match[1]);
	expect(targets.length).toBeGreaterThan(0);
	for (const target of targets) expect(target, target).toMatch(/^https:\/\//);
	expect(markdown).not.toMatch(/\]\(\//);
}

function h1(markdown: string): string {
	return markdown.split("\n")[0];
}

describe("page markdown", () => {
	const pages: [string, string, string][] = [
		["home", homeMarkdown(), "Dawid Dao Xuan"],
		["projects", projectsMarkdown(), "Projects"],
		["about", aboutMarkdown(), "About"],
		["dump", dumpMarkdown(), "Dump"],
	];

	for (const [name, markdown, title] of pages) {
		it(`${name} is non-empty, opens on its h1 and links absolutely`, () => {
			expect(markdown.trim().length).toBeGreaterThan(100);
			expect(h1(markdown)).toBe(`# ${title}`);
			expect(markdown.match(/^# /gm)).toHaveLength(1);
			expectAbsoluteLinks(markdown);
		});
	}

	it("links the showcase pages on the site's own origin", () => {
		expect(projectsMarkdown()).toContain(`(${SITE_URL}${BASE}/projects/vercel)`);
	});

	for (const entry of ENTRIES) {
		it(`project page ${entry.slug} carries its h1 and sections`, () => {
			const markdown = entryMarkdown(entry);
			expect(h1(markdown)).toContain(entryName(entry));
			for (const heading of ["## Context", "## What I owned", "## What I built", "## Impact"]) {
				expect(markdown).toContain(heading);
			}
			expect(markdown).toContain(`Source: ${SITE_URL}${BASE}/projects/${entry.slug}`);
		});
	}

	for (const entry of permalinkEntries()) {
		it(`note ${entry.slug} carries its title and its body`, () => {
			const markdown = dumpEntryMarkdown(entry);
			expect(h1(markdown)).toBe(`# ${entry.title}`);
			const firstParagraph = entry.body.find((block) => block.type === "p");
			if (firstParagraph?.type === "p") expect(markdown).toContain(firstParagraph.text);
			expectAbsoluteLinks(`${markdown}\n[self](${SITE_URL})`);
		});
	}

	it("the dump inlines short entries, code fenced with its language", () => {
		const markdown = dumpMarkdown();
		expect(markdown).toMatch(/```ts\n/);
		expect(markdown).toContain("revalidateTag hits every fetch with that tag");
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
