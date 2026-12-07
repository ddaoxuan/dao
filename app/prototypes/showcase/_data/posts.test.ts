import { describe, expect, it } from "vitest";

import { adjacentPosts, POSTS, postBySlug, readingMinutes } from "./posts";

const BANNED_DASHES = /[–—]/;

describe("POSTS", () => {
	it("is sorted newest first with unique slugs", () => {
		const dates = POSTS.map((post) => post.date);
		expect([...dates].sort().reverse()).toEqual(dates);
		expect(new Set(POSTS.map((post) => post.slug)).size).toBe(POSTS.length);
	});

	it("marks every post as a sample and gives every heading an id", () => {
		for (const post of POSTS) {
			expect(post.sample).toBe(true);
			const h2s = post.body.filter((block) => block.type === "h2");
			expect(h2s.length).toBeGreaterThanOrEqual(2);
			expect(h2s.length).toBeLessThanOrEqual(4);
			expect(post.body.filter((block) => block.type === "code")).toHaveLength(1);
			const ids = post.body.flatMap((block) => (block.type === "h2" || block.type === "h3" ? [block.id] : []));
			expect(new Set(ids).size).toBe(ids.length);
		}
	});

	it("keeps em and en dashes out of the copy", () => {
		expect(JSON.stringify(POSTS)).not.toMatch(BANNED_DASHES);
	});
});

describe("postBySlug", () => {
	it("finds a post and returns undefined for an unknown slug", () => {
		expect(postBySlug("what-a-software-factory-is")?.title).toBe("What a software factory is");
		expect(postBySlug("nope")).toBeUndefined();
	});
});

describe("readingMinutes", () => {
	const words = (n: number) => Array.from({ length: n }, () => "word").join(" ");

	it("divides words by 220 and rounds up", () => {
		expect(readingMinutes({ body: [{ type: "p", text: words(220) }] })).toBe(1);
		expect(readingMinutes({ body: [{ type: "p", text: words(221) }] })).toBe(2);
		expect(readingMinutes({ body: [{ type: "p", text: words(440) }] })).toBe(2);
	});

	it("counts list items and code, and never returns less than 1", () => {
		expect(readingMinutes({ body: [] })).toBe(1);
		expect(
			readingMinutes({
				body: [
					{ type: "ul", items: [words(200)] },
					{ type: "code", lang: "ts", code: words(30) },
				],
			}),
		).toBe(2);
	});
});

describe("adjacentPosts", () => {
	it("has no newer post for the newest and no older post for the oldest", () => {
		const first = POSTS[0];
		const last = POSTS[POSTS.length - 1];
		expect(adjacentPosts(first.slug).newer).toBeNull();
		expect(adjacentPosts(first.slug).older?.slug).toBe(POSTS[1].slug);
		expect(adjacentPosts(last.slug).older).toBeNull();
		expect(adjacentPosts(last.slug).newer?.slug).toBe(POSTS[POSTS.length - 2].slug);
	});

	it("returns nulls for an unknown slug", () => {
		expect(adjacentPosts("nope")).toEqual({ newer: null, older: null });
	});
});
