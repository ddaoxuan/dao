import { describe, expect, it } from "vitest";

import { DEFAULT_PALETTE, PALETTES, resolvePalette } from "./palettes";

describe("resolvePalette", () => {
	it("accepts every named palette", () => {
		for (const name of PALETTES) expect(resolvePalette(name)).toBe(name);
	});

	it("falls back to the default for missing or unknown names", () => {
		expect(DEFAULT_PALETTE).toBe("graphite");
		expect(resolvePalette(undefined)).toBe(DEFAULT_PALETTE);
		expect(resolvePalette("neon")).toBe(DEFAULT_PALETTE);
		expect(resolvePalette(["moss", "sand"])).toBe("moss");
	});
});
