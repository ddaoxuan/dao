import { describe, expect, it } from "vitest";

import { type Grid, type Mark, blocks, globe, halftone, note, prompt } from "./card-grid";

const tones = (grid: Grid) => new Set(grid.flat().flatMap((cell) => (cell ? [cell.tone] : [])));
const square = (grid: Grid) => grid.every((row) => row.length === grid.length);

describe("halftone", () => {
	const marks: Mark[] = [
		...Array.from({ length: 400 }, (_, i) => ({ x: i % 20, y: Math.floor(i / 20), r: 0.4, tone: "name" as const })),
		...Array.from({ length: 40 }, (_, i) => ({
			x: 2 + (i % 4) * 0.2,
			y: 2 + Math.floor(i / 4) * 0.1,
			r: 0.4,
			tone: "signal" as const,
		})),
	];

	it("fits any picture to a square grid of the given width", () => {
		const grid = halftone(marks, 12);
		expect(grid).toHaveLength(12);
		expect(square(grid)).toBe(true);
	});

	it("draws the same grid every time", () => {
		expect(halftone(marks, 12)).toEqual(halftone(marks, 12));
	});

	it("keeps the accent where it gathers, and sizes every dot within its cell", () => {
		const grid = halftone(marks, 12);
		expect(tones(grid)).toEqual(new Set(["name", "signal"]));
		for (const cell of grid.flat()) {
			if (!cell) continue;
			expect(cell.size).toBeGreaterThan(0);
			expect(cell.size).toBeLessThanOrEqual(1);
		}
	});
});

describe("the drawn pictures", () => {
	for (const [name, grid] of [
		["blocks", blocks()],
		["note", note()],
		["globe", globe()],
	] as const) {
		it(`${name} is a square grid with one touch of ochre`, () => {
			expect(square(grid)).toBe(true);
			expect(tones(grid).has("signal")).toBe(true);
			const cells = grid.flat().filter(Boolean);
			expect(cells.filter((cell) => cell?.tone === "signal").length).toBeLessThan(cells.length / 2);
		});
	}

	it("blocks keep the ochre to one cube's top", () => {
		const ochre = blocks()
			.flatMap((row, y) => row.map((cell) => (cell?.tone === "signal" ? y : -1)))
			.filter((y) => y >= 0);
		// The ochre top is the highest face: it sits in the upper part of the picture.
		expect(Math.max(...ochre)).toBeLessThan(20);
	});
});

describe("the role prompt", () => {
	const vercel = prompt({ logo: { width: 76 / 65, height: 1 } });
	const ved = prompt({ logo: { width: (118 / 46) * 1.2, height: 1.2 } });
	const devzone = prompt({ monogram: "DZ" });

	it("draws every role in one square frame, with the cursor as its one ochre touch", () => {
		for (const { grid } of [vercel, ved, devzone]) {
			expect(grid).toHaveLength(44);
			expect(square(grid)).toBe(true);
			expect(tones(grid)).toContain("signal");
		}
		expect(tones(devzone.grid)).toEqual(new Set(["ink", "name", "signal"]));
	});

	it("leaves the logo's slot free of dots and inside the frame", () => {
		for (const { grid, slot } of [vercel, ved]) {
			if (!slot) throw new Error("a logo gets a slot");
			expect(slot.x).toBeGreaterThan(0);
			expect(slot.x + slot.w).toBeLessThan(44);
			for (let y = Math.ceil(slot.y); y < Math.floor(slot.y + slot.h); y++) {
				for (let x = Math.ceil(slot.x); x < Math.floor(slot.x + slot.w); x++) expect(grid[y][x]).toBeNull();
			}
		}
		expect(devzone.slot).toBeNull();
	});

	it("keeps the logo's proportions", () => {
		expect(vercel.slot && vercel.slot.w / vercel.slot.h).toBeCloseTo(76 / 65);
		expect(ved.slot && ved.slot.w / ved.slot.h).toBeCloseTo(118 / 46);
	});
});
