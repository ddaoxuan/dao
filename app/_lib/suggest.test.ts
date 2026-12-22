import { describe, expect, it } from "vitest";

import { suggestionCandidates } from "./candidates";
import { suggest } from "./suggest";

const candidates = suggestionCandidates();
const pathFor = (missing: string) => suggest(missing, candidates)?.path;

describe("suggest", () => {
	it("finds the page by its slug, whichever section the path names", () => {
		expect(pathFor("/projects/vercel")).toBe("/projects/vercel");
		expect(pathFor("/dump/vercel")).toBe("/projects/vercel");
		expect(pathFor("/notes/speed-insights-behind-reverse-proxy")).toBe("/dump#speed-insights-behind-reverse-proxy");
	});

	it("forgives one slip in a slug of five letters or more", () => {
		expect(pathFor("/projects/vercl")).toBe("/projects/vercel");
		expect(pathFor("/dump/vercl")).toBe("/projects/vercel");
		expect(pathFor("/projects/enterprise-comerce")).toBe("/projects/enterprise-commerce");
		expect(pathFor("/projects/listdai")).toBe("/projects/listedai");
		expect(pathFor("/notes/speed-insights-behind-reverse-proxi")).toBe("/dump#speed-insights-behind-reverse-proxy");
	});

	it("forgives an extra letter and two letters swapped", () => {
		expect(pathFor("/projects/verccel")).toBe("/projects/vercel");
		expect(pathFor("/projects/verecl")).toBe("/projects/vercel");
	});

	it("reads an extra character that arrives percent-encoded, whatever its width", () => {
		expect(pathFor("/projects/vercel%23")).toBe("/projects/vercel");
		expect(pathFor("/projects/vercel%F0%9F%9A%80")).toBe("/projects/vercel");
	});

	it("reads the last segment, in any case, with or without a trailing slash", () => {
		expect(pathFor("/Projects/VERCL/")).toBe("/projects/vercel");
		expect(pathFor("/a/b/c/devzone")).toBe("/projects/devzone");
	});

	it("says nothing when the slug is too short, too far off, or no page's", () => {
		for (const missing of ["/projects/old-case-study", "/about/bio", "/missing", "/", "", "/dump/vrc"])
			expect(pathFor(missing), missing).toBeUndefined();
	});

	it("says nothing when two pages are equally close", () => {
		const twins = [
			{ slug: "alpha", path: "/projects/alpha", title: "Alpha" },
			{ slug: "alpho", path: "/projects/alpho", title: "Alpho" },
		];
		expect(suggest("/x/alphx", twins)).toBeNull();
		expect(suggest("/x/alpha", twins)?.path).toBe("/projects/alpha");
	});

	it("never suggests a section index", () => {
		const indexes = ["/", "/projects", "/dump", "/about"];
		const typed = ["projects", "dump", "about", "project", "dumps", "abuot", "projcts", "home"];
		for (const word of typed)
			for (const path of [`/${word}`, `/${word}/`, `/x/${word}`])
				expect(indexes, path).not.toContain(suggest(path, candidates)?.path);
		for (const candidate of candidates) expect(indexes, candidate.slug).not.toContain(candidate.path);
	});
});
