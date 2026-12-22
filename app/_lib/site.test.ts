import { describe, expect, it } from "vitest";

import { absolute, href, markdownHref } from "./site";

describe("site paths", () => {
	it("puts every path at the site root", () => {
		expect(href()).toBe("/");
		expect(href("/projects#built")).toBe("/projects#built");
		expect(absolute("")).toBe("https://www.daoxuan.dev");
		expect(absolute("/dump")).toBe("https://www.daoxuan.dev/dump");
		expect(markdownHref()).toBe("/md");
		expect(markdownHref("/about")).toBe("/md/about");
	});
});
