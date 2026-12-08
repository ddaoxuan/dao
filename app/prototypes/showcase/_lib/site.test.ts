import { describe, expect, it } from "vitest";

import { BASE, DEFAULT_FRAME, href, resolveFrame } from "./site";

describe("href", () => {
	it("leaves the default palette and frame out of the URL", () => {
		expect(href("graphite", "/dump")).toBe(`${BASE}/dump`);
		expect(href({ palette: "graphite", frame: DEFAULT_FRAME }, "/dump")).toBe(`${BASE}/dump`);
	});

	it("keeps another palette and puts the hash last", () => {
		expect(href("moss", "/projects#built")).toBe(`${BASE}/projects?palette=moss#built`);
		expect(href("sand", "#about")).toBe(`${BASE}?palette=sand#about`);
	});

	it("keeps a non-default frame alongside the palette", () => {
		expect(href({ palette: "graphite", frame: "1" }, "/dump")).toBe(`${BASE}/dump?frame=1`);
		expect(href({ palette: "moss", frame: "1" }, "/projects#built")).toBe(`${BASE}/projects?palette=moss&frame=1#built`);
		expect(href({ palette: "sand", frame: "1" })).toBe(`${BASE}?palette=sand&frame=1`);
	});

	it("keeps no frame as frame=0", () => {
		expect(href({ palette: "graphite", frame: null }, "/about")).toBe(`${BASE}/about?frame=0`);
		expect(href({ palette: "ink", frame: null })).toBe(`${BASE}?palette=ink&frame=0`);
	});
});

describe("resolveFrame", () => {
	it("defaults to the pager, frame=0 is none, frame=1..6 pick one", () => {
		expect(DEFAULT_FRAME).toBe("3");
		expect(resolveFrame("1")).toBe("1");
		expect(resolveFrame("6")).toBe("6");
		expect(resolveFrame(["4", "0"])).toBe("4");
		expect(resolveFrame("0")).toBe(null);
		expect(resolveFrame(undefined)).toBe("3");
		expect(resolveFrame("7")).toBe("3");
		expect(resolveFrame("true")).toBe("3");
	});

	it("keeps the frame number in links", () => {
		expect(href({ palette: "graphite", frame: "4" }, "/about")).toBe(`${BASE}/about?frame=4`);
	});
});
