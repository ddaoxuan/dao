import { describe, expect, it } from "vitest";

import config from "./next.config";

describe("next.config content negotiation", () => {
	it("HTML advertises its twin; a negotiated response does not", async () => {
		const rules = (await config.headers?.()) ?? [];
		const links = rules.filter((rule) => rule.headers.some((header) => header.key === "Link"));
		expect(links).toHaveLength(2);
		for (const rule of links) expect(rule.missing?.[0]).toMatchObject({ type: "header", key: "accept" });
	});

	it("sends no X-Robots-Tag: the site is indexed", async () => {
		const rules = (await config.headers?.()) ?? [];
		expect(rules.flatMap((rule) => rule.headers.map((header) => header.key))).not.toContain("X-Robots-Tag");
	});

	it("rewrites Accept: text/markdown and the .md suffix to the twins", async () => {
		const rewrites = await config.rewrites?.();
		if (!rewrites || Array.isArray(rewrites)) throw new Error("expected phased rewrites");
		expect(rewrites.beforeFiles?.map((rule) => [rule.source.split("(")[0], rule.destination])).toEqual([
			["/", "/md"],
			["/:path", "/md/:path"],
		]);
		expect(rewrites.afterFiles).toContainEqual({ source: "/index.md", destination: "/md" });
	});
});

describe("next.config redirects", () => {
	it("sends the old prototype URLs to the root for good", async () => {
		expect(await config.redirects?.()).toEqual([
			{ source: "/prototypes/showcase", destination: "/", permanent: true },
			{ source: "/prototypes/showcase/:path*", destination: "/:path*", permanent: true },
		]);
	});
});
