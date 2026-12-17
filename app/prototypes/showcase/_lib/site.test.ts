import { describe, expect, it } from "vitest";

import { BASE, href } from "./site";

describe("href", () => {
	it("leaves the default palette out of the URL", () => {
		expect(href("graphite", "/dump")).toBe(`${BASE}/dump`);
		expect(href({ palette: "graphite" }, "/dump")).toBe(`${BASE}/dump`);
	});

	it("keeps another palette and puts the hash last", () => {
		expect(href({ palette: "moss" }, "/projects#built")).toBe(`${BASE}/projects?palette=moss#built`);
		expect(href("sand", "#about")).toBe(`${BASE}?palette=sand#about`);
	});
});
