import { describe, expect, it } from "vitest";

import { commands, filterCommands, sections } from "./site";

describe("command palette filter", () => {
	it("returns every command for an empty query", () => {
		expect(filterCommands(commands, "  ")).toHaveLength(commands.length);
	});

	it("matches labels and hints case-insensitively, every word required", () => {
		expect(filterCommands(commands, "PROJ").map((c) => c.id)).toEqual(["go-projects"]);
		expect(filterCommands(commands, "commerce demo").map((c) => c.id)).toEqual([
			"open-ec-demo",
		]);
		expect(filterCommands(commands, "zzz")).toEqual([]);
	});

	it("offers a jump to every sidebar section", () => {
		for (const s of sections) {
			expect(commands.some((c) => c.href === `#${s.id}`)).toBe(true);
		}
	});

	it("opens external links only over https", () => {
		for (const c of commands.filter((c) => c.external)) {
			expect(c.href).toMatch(/^https:\/\//);
		}
	});
});
