import { describe, expect, it } from "vitest";

import { BASE, href } from "./site";

describe("href", () => {
	it("leaves the default palette out of the URL", () => {
		expect(href("ink", "/blog")).toBe(`${BASE}/blog`);
	});

	it("keeps another palette and puts the hash last", () => {
		expect(href("moss", "/uses#desk")).toBe(`${BASE}/uses?palette=moss#desk`);
		expect(href("sand", "#about")).toBe(`${BASE}?palette=sand#about`);
	});
});
