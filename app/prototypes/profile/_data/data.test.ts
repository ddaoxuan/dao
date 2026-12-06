import { describe, expect, it } from "vitest";

import { getDeploy } from "./deploy";
import { faq } from "./faq";
import { describeEvent, parseContributions } from "./github";
import { buildLlmsTxt } from "./llms";
import { formatDate, getPost, posts, readingTime } from "./posts";
import { absoluteUrl } from "./profile";
import { blogPostingSchema, personSchema, websiteSchema } from "./seo";
import { describeWeatherCode } from "./weather";
import { bandStops, coverArt } from "../_components/cover-art";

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

	it("declares the site as a WebSite authored by the person", () => {
		const site = websiteSchema();
		expect(site["@type"]).toBe("WebSite");
		expect(site.author["@id"]).toBe(personSchema()["@id"]);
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

describe("hero data", () => {
	const day = (date: string, row: number, col: number, level: number) =>
		`<td data-date="${date}" id="contribution-day-component-${row}-${col}" data-level="${level}"></td>`;

	it("parses GitHub's contribution calendar into weeks and the total", () => {
		const cells = Array.from({ length: 5 * 7 }, (_, i) =>
			day(`2026-01-${String((i % 28) + 1).padStart(2, "0")}`, i % 7, Math.floor(i / 7), i % 5),
		).join("");
		const parsed = parseContributions(`<h2>1,308\n  contributions\n  in the last year</h2>${cells}`);
		expect(parsed?.total).toBe("1,308");
		expect(parsed?.weeks).toHaveLength(5);
		expect(parsed?.weeks[1][3]).toEqual({ date: "2026-01-11", level: 0 });
	});

	it("returns null rather than a half-parsed calendar", () => {
		expect(parseContributions("<html>rate limited</html>")).toBeNull();
	});

	it("describes public events plainly and skips noise", () => {
		const base = { id: "1", created_at: "2026-12-06T10:00:00Z", repo: { name: "ddaoxuan/dao" } };
		expect(describeEvent({ ...base, type: "PushEvent", payload: { size: 2 } })?.text).toBe(
			"Pushed 2 commits to",
		);
		expect(
			describeEvent({ ...base, type: "PullRequestEvent", payload: { action: "opened", pull_request: { number: 16 } } })
				?.text,
		).toBe("Opened PR #16 in");
		expect(describeEvent({ ...base, type: "CreateEvent", payload: { ref_type: "branch", ref: "x" } })).toBeNull();
		expect(describeEvent({ ...base, type: "IssueCommentEvent", payload: {} })).toBeNull();
	});

	it("names WMO weather codes in plain words", () => {
		expect(describeWeatherCode(0)).toBe("clear");
		expect(describeWeatherCode(3)).toBe("overcast");
		expect(describeWeatherCode(63)).toBe("rain");
	});

	it("reports this site's deploy from Vercel's env, or a local build", () => {
		const local = getDeploy({} as NodeJS.ProcessEnv);
		expect(local.sha).toBeNull();
		expect(local.onVercel).toBe(false);
		const vercel = getDeploy({
			VERCEL: "1",
			VERCEL_GIT_COMMIT_SHA: "e03648cb932e2a7fc99616099089a47853b67ce8",
			VERCEL_GIT_COMMIT_MESSAGE: "feat: thing\n\nbody",
			VERCEL_GIT_COMMIT_REF: "ddaoxuan/profile-prototype",
			VERCEL_GIT_REPO_OWNER: "ddaoxuan",
			VERCEL_GIT_REPO_SLUG: "dao",
		} as unknown as NodeJS.ProcessEnv);
		expect(vercel.sha).toBe("e03648c");
		expect(vercel.message).toBe("feat: thing");
		expect(vercel.commitUrl).toBe(
			"https://github.com/ddaoxuan/dao/commit/e03648cb932e2a7fc99616099089a47853b67ce8",
		);
	});

	it("draws the same cover bands for a slug every time", () => {
		const a = coverArt("moving-a-storefront-to-vercel");
		expect(a).toEqual(coverArt("moving-a-storefront-to-vercel"));
		expect(a.bands.reduce((sum, b) => sum + b.size, 0)).toBeCloseTo(1, 6);
		expect(a.angle).toBeGreaterThanOrEqual(15);
		expect(a.angle).toBeLessThanOrEqual(165);
		expect(a).not.toEqual(coverArt("isr-and-ppr-for-large-catalogs"));
		expect(bandStops(a, ["a", "b", "c", "d", "e"])).toMatch(/^linear-gradient\(\d+deg, /);
	});
});
