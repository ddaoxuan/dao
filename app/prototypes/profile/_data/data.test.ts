import { describe, expect, it } from "vitest";

import { faq } from "./faq";
import { buildLlmsTxt } from "./llms";
import { formatDate, getPost, posts, readingTime } from "./posts";
import { absoluteUrl } from "./profile";
import { blogPostingSchema, faqSchema, personSchema } from "./seo";

describe("posts", () => {
	it("has unique slugs, newest first", () => {
		const slugs = posts.map((post) => post.slug);
		expect(new Set(slugs).size).toBe(slugs.length);
		const dates = posts.map((post) => post.date);
		expect(dates).toEqual([...dates].sort().reverse());
	});

	it("estimates reading time from body words, at least one minute", () => {
		expect(readingTime({ body: [{ type: "p", text: "word ".repeat(440) }] })).toBe(2);
		expect(readingTime({ body: [] })).toBe(1);
	});

	it("formats dates in British English without timezone drift", () => {
		expect(formatDate("2026-11-18")).toBe("18 November 2026");
	});

	it("looks posts up by slug", () => {
		expect(getPost(posts[0].slug)).toBe(posts[0]);
		expect(getPost("missing")).toBeUndefined();
	});
});

describe("structured data", () => {
	it("describes the person with facts only", () => {
		const person = personSchema();
		expect(person["@type"]).toBe("Person");
		expect(person.worksFor.name).toBe("Vercel");
		expect(person.address.addressLocality).toBe("London");
		expect(person.sameAs).toHaveLength(3);
	});

	it("never publishes a TODO answer in FAQPage", () => {
		const schema = faqSchema([...faq, { question: "Placeholder?", answer: "TODO: answer" }]);
		const answers = schema.mainEntity.map((q) => q.acceptedAnswer.text);
		expect(answers.length).toBeGreaterThan(0);
		expect(answers.some((text) => text.includes("TODO"))).toBe(false);
	});

	it("links each BlogPosting to its canonical URL", () => {
		const schema = blogPostingSchema(posts[0]);
		expect(schema.url).toBe(absoluteUrl(`/blog/${posts[0].slug}`));
		expect(schema.datePublished).toBe(posts[0].date);
	});
});

describe("llms.txt", () => {
	it("lists key pages and posts with absolute URLs and no placeholders", () => {
		const text = buildLlmsTxt();
		expect(text.startsWith("# Dawid Daoxuan\n")).toBe(true);
		expect(text).toContain(absoluteUrl("/about"));
		for (const post of posts) expect(text).toContain(absoluteUrl(`/blog/${post.slug}`));
		for (const item of faq) expect(text).toContain(item.question);
		expect(text).not.toContain("TODO");
	});
});
