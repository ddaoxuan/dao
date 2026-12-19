import { describe, expect, it } from "vitest";

import { BASE, SITE_URL, absolute, href } from "./site";

describe("site paths", () => {
	it("puts every path under the showcase", () => {
		expect(href()).toBe(BASE);
		expect(href("/projects#built")).toBe(`${BASE}/projects#built`);
		expect(absolute("/dump")).toBe(`${SITE_URL}${BASE}/dump`);
	});
});
