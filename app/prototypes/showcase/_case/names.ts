import type { ProjectEntry, WorkEntry } from "../_data/types";

export type Entry = WorkEntry | ProjectEntry;

/** The heading a case study goes by: a role for work (or the company), the title for a project. */
export function caseName(entry: Entry): string {
	if (entry.kind === "work") return entry.role ?? entry.company ?? entry.title;
	return entry.title;
}

/** The plain page title used in metadata, e.g. "Forward Deployed Engineer at Vercel" or "Smaki Azji, a project". */
export function caseTitle(entry: Entry): string {
	if (entry.kind === "project") return `${entry.title}, a project`;
	if (entry.role && entry.company) return `${entry.role} at ${entry.company}`;
	return caseName(entry);
}

/** The route below BASE, e.g. "/work/vercel". */
export function casePath(entry: Entry): string {
	return `/${entry.kind === "work" ? "work" : "projects"}/${entry.slug}`;
}
