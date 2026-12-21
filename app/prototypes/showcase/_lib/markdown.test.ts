import { describe, expect, it } from "vitest";

import { permalinkEntries } from "../_data/dump";
import type { DumpEntry } from "../_data/dump-types";
import { ENTRIES, entryBySlug, entryName } from "../_data/entries";
import type { WorkEntry } from "../_data/types";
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
	notFoundMarkdown,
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
			if (name === "dump") {
				expect(markdown).toContain("https://vercel.com/kb/fde/speed-insights-behind-reverse-proxy");
				expect(markdown).not.toMatch(/\]\(\//);
			} else {
				expectAbsoluteLinks(markdown);
			}
		});
	}

	it("links the showcase pages on the site's own origin", () => {
		expect(projectsMarkdown()).toContain(`(${SITE_URL}${BASE}/projects/vercel)`);
	});

	for (const entry of ENTRIES) {
		it(`project page ${entry.slug} carries its h1 and the sections it has something for`, () => {
			const markdown = entryMarkdown(entry);
			expect(h1(markdown)).toContain(entryName(entry));
			const sections: [string, string[] | null][] = [
				["## Context", entry.context],
				["## What I owned", entry.owned],
				["## What I built", entry.built],
				["## Impact", entry.impact],
			];
			for (const [heading, items] of sections) {
				if (items?.length) expect(markdown).toContain(heading);
				else expect(markdown).not.toContain(heading);
			}
			if (entry.kind === "work" && entry.published?.length) expect(markdown).toContain("## Published");
			else expect(markdown).not.toContain("## Published");
			expect(markdown).not.toMatch(/to come/i);
			expect(markdown).toContain(`Source: ${SITE_URL}${BASE}/projects/${entry.slug}`);
		});
	}

	it("renders a role's published pieces in a trailing ## Published section, newest first, with no meta line", () => {
		const vercel = entryBySlug("vercel");
		expect(vercel).toBeDefined();
		const vercelMd = entryMarkdown(vercel!);
		expect(vercelMd).not.toContain("Published:");
		expect(vercelMd.indexOf("## Published")).toBeGreaterThan(vercelMd.indexOf("## Context"));
		expect(vercelMd).toContain(
			"- [Set up Speed Insights behind a reverse proxy with multiple Vercel projects](https://vercel.com/kb/fde/speed-insights-behind-reverse-proxy) (FDE Field Notes, vercel.com, 2026-11-19)",
		);

		const multi: WorkEntry = {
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
		const multiMd = entryMarkdown(multi);
		expect(multiMd).not.toContain("Published:");
		expect(multiMd.indexOf("## Published")).toBeGreaterThan(multiMd.indexOf("## Impact"));
		expect(multiMd).toContain(
			"## Published\n\n- [Newer post](https://example.com/newer) (Notes, example.com, 2026-08-05)\n- [Older post](https://example.com/older) (example.com, 2026-01-10)",
		);
	});

	it("home lists enterprise-commerce, ListedAI and Smaki Azji under Things I’ve built, without places-visited", () => {
		const markdown = homeMarkdown();
		expect(markdown).toContain(
			"An open-source storefront I helped build, a startup I co-founded and exited, and a restaurant’s website.",
		);
		const builtSection = markdown.slice(markdown.indexOf("## Things I’ve built"), markdown.indexOf("## From the dump"));
		const commercePos = builtSection.indexOf("enterprise-commerce");
		const listedPos = builtSection.indexOf("ListedAI");
		const smakiPos = builtSection.indexOf("Smaki Azji");
		expect(commercePos).toBeGreaterThan(-1);
		expect(listedPos).toBeGreaterThan(commercePos);
		expect(smakiPos).toBeGreaterThan(listedPos);
		expect(builtSection).not.toContain("places-visited");
		expect(builtSection).not.toContain("land-visualizer");
	});

	it("home carries the Virgin Experience Days e-commerce lead, web topics and About copy without repeating the enterprise-commerce summary", () => {
		const markdown = homeMarkdown();
		const commerceSection = markdown.slice(
			markdown.indexOf("## Next.js e-commerce"),
			markdown.indexOf("## SEO, AEO and web performance"),
		);
		expect(commerceSection).toContain(
			"## Next.js e-commerce\n\nI spent five years moving Virgin Experience Days’ storefronts from .NET and PHP to Next.js. I was also a core contributor to Blazity’s open-source enterprise-commerce. Blazity/enterprise-commerce has 708 stars on GitHub.",
		);
		expect(commerceSection).not.toContain("An open-source Next.js storefront with Shopify and Algolia.");
		expect(markdown).toContain(
			"- SEO: At Virgin Experience Days the site reached #1 on Google for “spa days” for the first time. Every page on this site carries JSON-LD structured data and its own Open Graph image.",
		);
		expect(markdown).toContain(
			"- Web performance: At Virgin Experience Days the US storefront got faster and its pages smaller. At Vercel I wrote up how to run Speed Insights behind a reverse proxy. https://vercel.com/kb/fde/speed-insights-behind-reverse-proxy",
		);
		expect(markdown).toContain(
			"## About\n\nBefore Vercel I was at Virgin Experience Days, first as a frontend developer and then as a senior developer. Before that I built React front ends at Devzone, and websites for local businesses on my own.",
		);
	});

	it("formats a native dump note with its title, body and canonical source", () => {
		const note: DumpEntry = {
			slug: "example-note",
			date: "2026-12-01",
			kind: "note",
			title: "Example note",
			summary: "A short summary.",
			tags: ["Next.js"],
			permalink: true,
			body: [{ type: "p", text: "First paragraph." }],
		};
		const markdown = dumpEntryMarkdown(note);
		expect(h1(markdown)).toBe("# Example note");
		expect(markdown).toContain("First paragraph.");
		expect(markdown).toContain(`Source: ${SITE_URL}${BASE}/dump/example-note`);
	});

	it("the dump lists the published Speed Insights entry and mentions no samples", () => {
		const markdown = dumpMarkdown();
		expect(markdown).toContain("Set up Speed Insights behind a reverse proxy with multiple Vercel projects");
		expect(markdown).toContain("https://vercel.com/kb/fde/speed-insights-behind-reverse-proxy");
		expect(markdown).not.toMatch(/sample/i);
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
		for (const section of [
			"## When to use this site",
			"## Pages",
			"## Work",
			"## Open source",
			"## Startup",
			"## Side projects",
			"## Published",
			"## Elsewhere",
		]) {
			expect(text).toContain(`\n${section}\n`);
		}
		// Optional lists the dump's own notes, last, and only once there are any.
		const notes = permalinkEntries().length > 0;
		expect(text.includes("\n## Optional\n")).toBe(notes);
		expect(
			text
				.trimEnd()
				.split("\n## ")
				.at(-1)
				?.startsWith(notes ? "Optional" : "Elsewhere"),
		).toBe(true);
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
		expect(home).toContain(`[The work at Virgin Experience Days](${SITE_URL}${BASE}/projects/virgin-experience-days)`);
		expect(home).toContain(`[enterprise-commerce](${SITE_URL}${BASE}/projects/enterprise-commerce)`);
	});
});

describe("llms.txt guidance", () => {
	it("says when to use the site before it lists the pages, and offers nothing", () => {
		const text = llmsTxt();
		expect(text.indexOf("## When to use this site")).toBeLessThan(text.indexOf("## Pages"));
		expect(text).toContain("Use it for:");
		expect(text).toContain("How to read it:");
		expect(text).not.toMatch(/hire|available for|contact me|services/i);
	});
});

describe("notFoundMarkdown", () => {
	it("says there is no page at the path and links llms.txt and home", () => {
		const text = notFoundMarkdown(["projects", "nope"]);
		expect(text.startsWith("# Not found\n")).toBe(true);
		expect(text).toContain(`${SITE_URL}${BASE}/projects/nope`);
		expect(text).toContain(`${SITE_URL}${BASE}/llms.txt`);
	});
});
