// Node runs this file directly in garden.test.mjs (native type stripping), so its
// relative imports must stay type-only: a runtime import would need a ".ts"
// extension, which the repo's tsconfig rejects.
import type { Entry, InlineText } from "./types";

export type Inline =
	| { type: "text"; text: string }
	| { type: "link"; slug: string; label?: string }
	| { type: "footnote"; n: number }
	| { type: "em"; text: string }
	| { type: "code"; text: string };

const INLINE = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]|\[\^(\d+)\]|\*([^*]+)\*|`([^`]+)`/g;

/** The one parser for inline syntax, used for rendering and for backlinks alike. */
export function parseInline(text: InlineText): Inline[] {
	const out: Inline[] = [];
	let last = 0;
	for (const m of text.matchAll(INLINE)) {
		if (m.index > last) out.push({ type: "text", text: text.slice(last, m.index) });
		const [, slug, label, footnote, em, code] = m;
		if (slug !== undefined) {
			out.push(label === undefined ? { type: "link", slug: slug.trim() } : { type: "link", slug: slug.trim(), label });
		} else if (footnote !== undefined) out.push({ type: "footnote", n: Number(footnote) });
		else if (em !== undefined) out.push({ type: "em", text: em });
		else out.push({ type: "code", text: code });
		last = m.index + m[0].length;
	}
	if (last < text.length) out.push({ type: "text", text: text.slice(last) });
	return out;
}

function bodyTexts(entry: Entry): InlineText[] {
	const texts: InlineText[] = [];
	for (const block of entry.body) {
		if (block.type === "list") texts.push(...block.items);
		else if (block.type === "paragraph" || block.type === "quote" || block.type === "margin") texts.push(block.text);
	}
	return texts;
}

/** Distinct slugs an entry links to, in first-seen order. */
export function outgoingLinks(entry: Entry): string[] {
	const slugs = new Set<string>();
	for (const text of [...bodyTexts(entry), ...entry.footnotes]) {
		for (const token of parseInline(text)) if (token.type === "link") slugs.add(token.slug);
	}
	return [...slugs];
}

/**
 * For every entry slug, the entries that link to it. Each linking entry appears
 * once however often it links, and an entry's link to itself is not a backlink.
 * Throws on a duplicate slug or a link to a slug that doesn't exist.
 */
export function buildBacklinks(entries: readonly Entry[]): Map<string, Entry[]> {
	const backlinks = new Map<string, Entry[]>();
	for (const entry of entries) {
		if (backlinks.has(entry.slug)) throw new Error(`Duplicate garden slug "${entry.slug}"`);
		backlinks.set(entry.slug, []);
	}
	for (const entry of entries) {
		for (const target of outgoingLinks(entry)) {
			const list = backlinks.get(target);
			if (!list) throw new Error(`"${entry.slug}" links to unknown entry "${target}"`);
			if (target !== entry.slug) list.push(entry);
		}
	}
	return backlinks;
}

/** Throws unless the body references footnotes 1..n each exactly once, so ids on the page are unique. */
export function checkFootnotes(entry: Entry): void {
	const seen = new Map<number, number>();
	for (const text of bodyTexts(entry)) {
		for (const token of parseInline(text)) {
			if (token.type === "footnote") seen.set(token.n, (seen.get(token.n) ?? 0) + 1);
		}
	}
	for (let n = 1; n <= entry.footnotes.length; n++) {
		if (seen.get(n) !== 1) throw new Error(`"${entry.slug}" must reference footnote ${n} exactly once`);
		seen.delete(n);
	}
	if (seen.size > 0) throw new Error(`"${entry.slug}" references missing footnote ${[...seen.keys()].join(", ")}`);
}
