import { describe, expect, it } from "vitest";

import { formatPostDate, getPost, posts } from "./posts";

describe("zine posts", () => {
	it("has 3-4 posts with unique slugs", () => {
		expect(posts.length).toBeGreaterThanOrEqual(3);
		expect(posts.length).toBeLessThanOrEqual(4);
		expect(new Set(posts.map((post) => post.slug)).size).toBe(posts.length);
	});

	it("gives every post a few paragraphs and at least one code block", () => {
		for (const post of posts) {
			const kinds = post.body.map((block) => block.type);
			expect(kinds.filter((kind) => kind === "p").length, post.slug).toBeGreaterThanOrEqual(3);
			expect(kinds, post.slug).toContain("code");
		}
	});

	it("finds a post by slug and returns undefined for an unknown one", () => {
		expect(getPost(posts[0].slug)).toBe(posts[0]);
		expect(getPost("no-such-post")).toBeUndefined();
	});

	it("formats dates in British style", () => {
		expect(formatPostDate("2026-11-18")).toBe("18 Nov 2026");
	});
});
