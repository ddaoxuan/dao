// Run with: node --test app/prototypes/garden/garden.test.mjs
// A .mjs file so `next build` doesn't type-check it; Node strips the types from links.ts.
import assert from "node:assert/strict";
import { test } from "node:test";

import { buildBacklinks, checkFootnotes, outgoingLinks, parseInline } from "./_content/links.ts";

const entry = (slug, ...paragraphs) => ({
	kind: "note",
	slug,
	title: slug,
	summary: "",
	stage: "seedling",
	planted: "2026-01-01",
	tended: "2026-01-01",
	body: paragraphs.map((text) => ({ type: "paragraph", text })),
	footnotes: [],
});

const slugsOf = (entries) => entries.map((e) => e.slug);

test("parseInline splits text into links, footnotes, emphasis and code", () => {
	assert.deepEqual(parseInline("See [[isr]] and [[ppr|the shell]][^1], *really* `revalidate`."), [
		{ type: "text", text: "See " },
		{ type: "link", slug: "isr" },
		{ type: "text", text: " and " },
		{ type: "link", slug: "ppr", label: "the shell" },
		{ type: "footnote", n: 1 },
		{ type: "text", text: ", " },
		{ type: "em", text: "really" },
		{ type: "text", text: " " },
		{ type: "code", text: "revalidate" },
		{ type: "text", text: "." },
	]);
});

test("parseInline leaves plain text alone", () => {
	assert.deepEqual(parseInline("no links here"), [{ type: "text", text: "no links here" }]);
	assert.deepEqual(parseInline(""), []);
});

test("A links to B, so B's backlinks include A", () => {
	const backlinks = buildBacklinks([entry("a", "go to [[b]]"), entry("b", "nothing"), entry("c", "[[b|label]]")]);
	assert.deepEqual(slugsOf(backlinks.get("b")), ["a", "c"]);
	assert.deepEqual(slugsOf(backlinks.get("a")), []);
	assert.deepEqual(slugsOf(backlinks.get("c")), []);
});

test("links in lists, quotes, margin notes and footnotes count", () => {
	const a = {
		...entry("a"),
		body: [
			{ type: "list", items: ["[[b]]"] },
			{ type: "quote", text: "[[c]]" },
			{ type: "margin", text: "[[d]]" },
			{ type: "code", language: "ts", code: "[[e]]" },
		],
		footnotes: ["[[f]]"],
	};
	assert.deepEqual(outgoingLinks(a), ["b", "c", "d", "f"]);
});

test("an entry linking twice counts once, and a self-link is not a backlink", () => {
	const backlinks = buildBacklinks([entry("a", "[[b]] then [[b|again]]", "[[a]] and [[b]]"), entry("b")]);
	assert.deepEqual(slugsOf(backlinks.get("b")), ["a"]);
	assert.deepEqual(slugsOf(backlinks.get("a")), []);
});

test("a link to an unknown entry throws", () => {
	assert.throws(() => buildBacklinks([entry("a", "see [[missing]]")]), /"a" links to unknown entry "missing"/);
});

test("a duplicate slug throws", () => {
	assert.throws(() => buildBacklinks([entry("a"), entry("a")]), /Duplicate garden slug "a"/);
});

test("checkFootnotes wants each footnote referenced exactly once", () => {
	const ok = { ...entry("a", "one[^1] two[^2]"), footnotes: ["x", "y"] };
	assert.doesNotThrow(() => checkFootnotes(ok));
	assert.throws(() => checkFootnotes({ ...ok, footnotes: ["x"] }), /missing footnote 2/);
	assert.throws(() => checkFootnotes({ ...entry("a", "one[^1] [^1]"), footnotes: ["x"] }), /footnote 1 exactly once/);
	assert.throws(() => checkFootnotes({ ...entry("a", "none"), footnotes: ["x"] }), /footnote 1 exactly once/);
});
