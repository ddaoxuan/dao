import { DUMP } from "../_data/dump";
import { ENTRIES, entryPath, entryTitle } from "../_data/entries";
import type { Candidate } from "./suggest";

export function suggestionCandidates(): Candidate[] {
	return [
		...ENTRIES.map((entry) => ({
			slug: entry.slug,
			path: entryPath(entry),
			title: entryTitle(entry),
			summary: entry.summary,
		})),
		...DUMP.map((note) => ({
			slug: note.slug,
			path: note.permalink ? `/dump/${note.slug}` : `/dump#${note.slug}`,
			title: note.title,
			summary: note.summary,
		})),
	];
}
