import { BASE } from "./base";
import { entries } from "./entries";
import { buildBacklinks, checkFootnotes } from "./links";
import type { Entry, Stage } from "./types";

export { BASE } from "./base";
export { books } from "./books";
export type { Book, Block, Entry, Stage } from "./types";

// Runs once at build: a dead wiki-link, duplicate slug or stray footnote fails the build.
const backlinks = buildBacklinks(entries);
entries.forEach(checkFootnotes);

export const STAGES: readonly Stage[] = ["seedling", "budding", "evergreen"];

const byTendedDesc = (a: Entry, b: Entry) => b.tended.localeCompare(a.tended);

export const essays = entries.filter((e) => e.kind === "essay").sort(byTendedDesc);
export const notes = entries.filter((e) => e.kind === "note").sort(byTendedDesc);
export const recentlyTended = [...entries].sort(byTendedDesc).slice(0, 5);

export function findEntry(slug: string, kind?: Entry["kind"]): Entry | undefined {
	return entries.find((e) => e.slug === slug && (kind === undefined || e.kind === kind));
}

export function getEntry(slug: string): Entry {
	const entry = findEntry(slug);
	if (!entry) throw new Error(`Unknown garden entry "${slug}"`);
	return entry;
}

export function backlinksTo(slug: string): Entry[] {
	return [...(backlinks.get(slug) ?? [])].sort(byTendedDesc);
}

export function hrefFor(entry: Entry): string {
	return `${BASE}/${entry.kind === "essay" ? "blog" : "notes"}/${entry.slug}`;
}

export function formatDate(iso: string): string {
	return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
		day: "numeric",
		month: "short",
		year: "numeric",
		timeZone: "UTC",
	});
}
