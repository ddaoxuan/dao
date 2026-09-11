import { describe, expect, it } from "vitest";

import { cn } from "./utils";

describe("cn", () => {
	it("joins non-conflicting classes", () => {
		expect(cn("flex", "items-center")).toBe("flex items-center");
	});

	it("lets the last Tailwind class win on a conflict", () => {
		expect(cn("p-2", "p-4")).toBe("p-4");
		expect(cn("text-red-500", "text-blue-500")).toBe("text-blue-500");
	});

	it("drops falsy values instead of stringifying them", () => {
		expect(cn("base", false && "hidden", null, undefined, "")).toBe("base");
	});

	it("supports clsx object and array syntax", () => {
		expect(cn("base", { active: true, disabled: false })).toBe("base active");
		expect(cn(["a", "b"], "c")).toBe("a b c");
	});

	it("returns an empty string when given nothing usable", () => {
		expect(cn()).toBe("");
		expect(cn(null, undefined, false)).toBe("");
	});
});
