import { PROJECTS } from "./projects";
import type { ProjectEntry, WorkEntry } from "./types";
import { WORK } from "./work";

export type Entry = WorkEntry | ProjectEntry;

/** Every page under /projects: roles first (newest first), then side projects. */
export const ENTRIES: Entry[] = [...WORK, ...PROJECTS];

export function entryBySlug(slug: string): Entry | undefined {
	return ENTRIES.find((entry) => entry.slug === slug);
}

/** The heading an entry goes by: the role for work (or the company), the title for a project. */
export function entryName(entry: Entry): string {
	if (entry.kind === "work") return entry.role ?? entry.company ?? entry.title;
	return entry.title;
}

/** The plain page title used in metadata, e.g. "Forward Deployed Engineer at Vercel". */
export function entryTitle(entry: Entry): string {
	if (entry.kind === "project") return `${entry.owner ?? ""}${entry.title}`;
	if (entry.role && entry.company) return `${entry.role} at ${entry.company}`;
	return entryName(entry);
}

export function entryPath(entry: Entry): string {
	return `/projects/${entry.slug}`;
}

/** What goes in a listing's left column: when, for a role; what kind, for a project. */
export function entryWhen(entry: Entry): string | null {
	if (entry.kind === "work") return entry.current ? "Now" : entry.period;
	return entry.owner ? "Open source" : "Side project";
}

export function adjacentEntries(slug: string): { prev: Entry | null; next: Entry | null } {
	const index = ENTRIES.findIndex((entry) => entry.slug === slug);
	if (index === -1) return { prev: null, next: null };
	return { prev: ENTRIES[index - 1] ?? null, next: ENTRIES[index + 1] ?? null };
}
