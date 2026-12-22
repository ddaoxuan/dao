import { describe, expect, it } from "vitest";

import { positionLine, tenure } from "./entries";

describe("tenure", () => {
	it("counts whole months, both ends included, as LinkedIn does", () => {
		expect(tenure("2024-01", "2026-07")).toBe("2 yrs 7 mos");
		expect(tenure("2021-08", "2026-07")).toBe("5 yrs");
		expect(tenure("2019-01", "2021-08")).toBe("2 yrs 8 mos");
		expect(tenure("2025-12", "2026-12")).toBe("1 yr 1 mo");
		expect(tenure("2026-07", "2026-07")).toBe("1 mo");
	});

	it("runs a position that still lasts to the current month", () => {
		expect(tenure("2026-07", null, new Date("2026-12-22T12:00:00Z"))).toBe("6 mos");
		expect(tenure("2025-07", null, new Date("2026-06-30T12:00:00Z"))).toBe("1 yr");
	});

	it("puts a position's time after its dates", () => {
		expect(positionLine({ title: "Senior Developer", terms: "Contract", from: "2024-01", to: "2026-07" })).toBe(
			"Senior Developer, contract, Jan 2024 – Jul 2026 (2 yrs 7 mos)",
		);
	});
});
