import { describe, expect, it } from "vitest";

import { BASE, href, resolveFrame } from "./site";

describe("href", () => {
	it("leaves the default palette out of the URL", () => {
		expect(href("ink", "/dump")).toBe(`${BASE}/dump`);
		expect(href({ palette: "ink", frame: null }, "/dump")).toBe(`${BASE}/dump`);
	});

	it("keeps another palette and puts the hash last", () => {
		expect(href("moss", "/projects#built")).toBe(`${BASE}/projects?palette=moss#built`);
		expect(href("sand", "#about")).toBe(`${BASE}?palette=sand#about`);
	});

	it("keeps the frame alongside the palette", () => {
		expect(href({ palette: "ink", frame: "1" }, "/dump")).toBe(`${BASE}/dump?frame=1`);
		expect(href({ palette: "moss", frame: "1" }, "/projects#built")).toBe(`${BASE}/projects?palette=moss&frame=1#built`);
		expect(href({ palette: "sand", frame: "1" })).toBe(`${BASE}?palette=sand&frame=1`);
	});
});

describe("resolveFrame", () => {
	it("accepts frame=1..6 and nothing else", () => {
		expect(resolveFrame("1")).toBe("1");
		expect(resolveFrame("6")).toBe("6");
		expect(resolveFrame(["3", "0"])).toBe("3");
		expect(resolveFrame(undefined)).toBe(null);
		expect(resolveFrame("7")).toBe(null);
		expect(resolveFrame("true")).toBe(null);
	});

	it("keeps the frame number in links", () => {
		expect(href({ palette: "ink", frame: "4" }, "/about")).toBe(`${BASE}/about?frame=4`);
	});
});
