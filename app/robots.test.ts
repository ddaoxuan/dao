import { describe, expect, it } from "vitest";

import robots from "./robots";

describe("robots.txt", () => {
	it("lets everything be crawled and names the sitemap", () => {
		expect(robots()).toEqual({
			rules: [{ userAgent: "*", allow: "/" }],
			sitemap: "https://www.daoxuan.dev/sitemap.xml",
		});
	});
});
