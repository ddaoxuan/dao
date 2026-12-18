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
	llmsFullTxt,
	llmsTxt,
	markdownFor,
	markdownRoutes,
	projectMeta,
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

describe("llms.txt", () => {
	const text = llmsTxt();

	it("follows llmstxt.org: an h1, a quoted summary, then h2 sections of links", () => {
		const lines = text.split("\n");
		expect(lines[0]).toBe("# Dawid Dao Xuan");
		expect(lines[2]).toMatch(/^> Forward Deployed Engineer at Vercel\./);
		expect(text.match(/^# /gm)).toHaveLength(1);
		for (const section of ["## Pages", "## Work", "## Open source", "## Startup", "## Side projects", "## Published", "## Elsewhere", "## Optional"]) {
			expect(text).toContain(`\n${section}\n`);
		}
		expect(text.trimEnd().split("\n## ").at(-1)?.startsWith("Optional")).toBe(true);
		expectAbsoluteLinks(text);
	});

	it("links every page to its Markdown twin", () => {
		for (const entry of ENTRIES) expect(text).toContain(`(${SITE_URL}${BASE}/md/projects/${entry.slug})`);
		for (const entry of permalinkEntries()) expect(text).toContain(`(${SITE_URL}${BASE}/md/dump/${entry.slug})`);
		for (const path of ["", "/projects", "/about", "/dump"]) expect(text).toContain(`(${SITE_URL}${BASE}/md${path})`);
	});

	it("says how to get Markdown and where the full text is", () => {
		expect(text).toContain("Accept: text/markdown");
		expect(text).toContain(`${SITE_URL}${BASE}/llms-full.txt`);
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

describe("twins match their pages", () => {
	it("a project's twin leaves out the Site fact, as the page does", () => {
		const entry = ENTRIES.find((item) => item.kind === "project" && item.facts.some((fact) => fact.term === "Site"));
		if (!entry || entry.kind !== "project") throw new Error("no project with a Site fact");
		expect(projectMeta(entry).some((item) => item.startsWith("Site:"))).toBe(false);
	});

	it("home carries the focus links the page shows", () => {
		const home = homeMarkdown();
		expect(home).toContain(`[The work at Vercel](${SITE_URL}${BASE}/projects/vercel)`);
		expect(home).toContain(`[What a software factory is](${SITE_URL}${BASE}/dump/what-a-software-factory-is)`);
		expect(home).toContain(`[enterprise-commerce](${SITE_URL}${BASE}/projects/enterprise-commerce)`);
	});
});
