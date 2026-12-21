import { PROJECTS } from "./projects";
import type { Position, ProjectEntry, WorkEntry } from "./types";
import { WORK } from "./work";

export type Entry = WorkEntry | ProjectEntry;

/** Whether an entry has a page of its own. A role may be listed with its dates and no page. */
export function hasPage(entry: Entry): boolean {
	return entry.kind === "project" || entry.page !== false;
}

/** Every page under /projects: roles first (newest first), then side projects. */
export const ENTRIES: Entry[] = [...WORK, ...PROJECTS].filter(hasPage);

export function entryBySlug(slug: string): Entry | undefined {
	return ENTRIES.find((entry) => entry.slug === slug);
}

/** The heading an entry goes by: the latest title for work, the title for a project. */
export function entryName(entry: Entry): string {
	if (entry.kind === "work") return entry.positions[0].title;
	return entry.title;
}

/** Who a role was for: the company, or "Self-employed". */
export function employer(entry: WorkEntry): string {
	return entry.company ?? "Self-employed";
}

/** The plain page title used in metadata, e.g. "Forward Deployed Engineer at Vercel". */
export function entryTitle(entry: Entry): string {
	if (entry.kind === "project") return `${entry.owner ?? ""}${entry.title}`;
	const title = entryName(entry);
	return entry.company ? `${title} at ${entry.company}` : `${title}, self-employed`;
}

export function entryPath(entry: Entry): string {
	return `/projects/${entry.slug}`;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function month(value: string): string {
	const [year, index] = value.split("-");
	return `${MONTHS[Number(index) - 1]} ${year}`;
}

/** A span of months, e.g. "Jan 2024 – Jul 2026" or "Jul 2026 – now". */
function months(from: string, to: string | null): string {
	return `${month(from)} – ${to ? month(to) : "now"}`;
}

/** A span of years for a list's narrow column: "Now" while it lasts, else "2021 – 2026" (or one year). */
function years(from: string, to: string | null): string {
	if (!to) return "Now";
	const [start, end] = [from.slice(0, 4), to.slice(0, 4)];
	return start === end ? start : `${start} – ${end}`;
}

/** The whole time at a company, from its first position to its last. */
function span(entry: WorkEntry): { from: string; to: string | null } {
	return { from: entry.positions[entry.positions.length - 1].from, to: entry.positions[0].to };
}

/** What goes in a listing's left column: the years, for a role; what kind, for a project. */
export function entryWhen(entry: Entry): string {
	if (entry.kind === "work") {
		const { from, to } = span(entry);
		return years(from, to);
	}
	return entry.label;
}

/** A role's dates in full, for its page: "Aug 2021 – Jul 2026". */
export function workDates(entry: WorkEntry): string {
	const { from, to } = span(entry);
	return months(from, to);
}

/** One position as a line: "Senior Developer, contract, Jan 2024 – Jul 2026". */
export function positionLine(position: Position): string {
	return `${position.title}, ${position.terms.toLowerCase()}, ${months(position.from, position.to)}`;
}

/** One row per position held, newest first, for the /about timeline. */
export function timeline(): { entry: WorkEntry; position: Position; when: string }[] {
	return WORK.flatMap((entry) =>
		entry.positions.map((position) => ({ entry, position, when: years(position.from, position.to) })),
	);
}

export function adjacentEntries(slug: string): { prev: Entry | null; next: Entry | null } {
	const index = ENTRIES.findIndex((entry) => entry.slug === slug);
	if (index === -1) return { prev: null, next: null };
	return { prev: ENTRIES[index - 1] ?? null, next: ENTRIES[index + 1] ?? null };
}
