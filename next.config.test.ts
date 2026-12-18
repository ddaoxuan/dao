import { describe, expect, it } from "vitest";

import config from "./next.config";

const SHOWCASE = "/prototypes/showcase";

describe("next.config content negotiation", () => {
	it("every page and twin varies on Accept, so caches keep HTML and Markdown apart", async () => {
		const rules = (await config.headers?.()) ?? [];
		const varies = rules.filter((rule) => rule.headers.some((header) => header.key === "Vary" && header.value === "Accept"));
		expect(varies.map((rule) => rule.source)).toEqual([SHOWCASE, expect.stringContaining(`${SHOWCASE}/:path(`), `${SHOWCASE}/md/:path*`]);
		expect(varies.every((rule) => !rule.has && !rule.missing)).toBe(true);
	});

	it("HTML advertises its twin; a negotiated response does not", async () => {
		const rules = (await config.headers?.()) ?? [];
		const links = rules.filter((rule) => rule.headers.some((header) => header.key === "Link"));
		expect(links).toHaveLength(2);
		for (const rule of links) expect(rule.missing?.[0]).toMatchObject({ type: "header", key: "accept" });
	});

	it("rewrites Accept: text/markdown and the .md suffix to the twins", async () => {
		const rewrites = await config.rewrites?.();
		if (!rewrites || Array.isArray(rewrites)) throw new Error("expected phased rewrites");
		expect(rewrites.beforeFiles.map((rule) => rule.destination)).toEqual([`${SHOWCASE}/md`, `${SHOWCASE}/md/:path`]);
		expect(rewrites.afterFiles).toContainEqual({ source: `${SHOWCASE}/index.md`, destination: `${SHOWCASE}/md` });
	});

	it("ships Geist with the link-preview images", () => {
		const includes = Object.values(config.outputFileTracingIncludes ?? {}).flat();
		expect(includes.some((glob) => glob.includes("geist/dist/fonts"))).toBe(true);
	});
});
