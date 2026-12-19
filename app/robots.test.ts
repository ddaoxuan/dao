import { describe, expect, it } from "vitest";

import robots from "./robots";

describe("robots.txt", () => {
	it("lets everything be crawled, so crawlers can read the noindex, and names no sitemap", () => {
		expect(robots()).toEqual({ rules: [{ userAgent: "*", allow: "/" }] });
	});
});
