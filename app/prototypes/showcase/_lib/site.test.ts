import { describe, expect, it } from "vitest";

import { BASE, href, resolveFrame } from "./site";

describe("href", () => {
	it("leaves the default palette out of the URL", () => {
		expect(href("ink", "/dump")).toBe(`${BASE}/dump`);
		expect(href({ palette: "ink", frame: false }, "/dump")).toBe(`${BASE}/dump`);
	});

	it("keeps another palette and puts the hash last", () => {
		expect(href("moss", "/projects#built")).toBe(`${BASE}/projects?palette=moss#built`);
		expect(href("sand", "#about")).toBe(`${BASE}?palette=sand#about`);
	});

	it("keeps the frame alongside the palette", () => {
		expect(href({ palette: "ink", frame: true }, "/dump")).toBe(`${BASE}/dump?frame=1`);
		expect(href({ palette: "moss", frame: true }, "/projects#built")).toBe(`${BASE}/projects?palette=moss&frame=1#built`);
		expect(href({ palette: "sand", frame: true })).toBe(`${BASE}?palette=sand&frame=1`);
	});
});

describe("resolveFrame", () => {
	it("is on only for frame=1", () => {
		expect(resolveFrame("1")).toBe(true);
		expect(resolveFrame(["1", "0"])).toBe(true);
		expect(resolveFrame(undefined)).toBe(false);
		expect(resolveFrame("true")).toBe(false);
	});
});
