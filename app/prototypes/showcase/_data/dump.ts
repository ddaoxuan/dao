import type { Block, DumpEntry, DumpKind } from "./dump-types";

export const KIND_LABEL: Record<DumpKind, string> = {
	note: "Note",
	til: "TIL",
	link: "Link",
	snippet: "Snippet",
};

/** Newest first. */
export const DUMP: DumpEntry[] = [
	{
		slug: "speed-insights-behind-reverse-proxy",
		date: "2026-11-19",
		kind: "note",
		title: "Set up Speed Insights behind a reverse proxy with multiple Vercel projects",
		summary:
			"How to run Speed Insights and Web Analytics when a reverse proxy (Akamai, Cloudflare) routes paths on one domain to different Vercel projects.",
		tags: ["Vercel", "Speed Insights", "Web Analytics"],
		permalink: false,
		body: [],
		external: {
			href: "https://vercel.com/kb/fde/speed-insights-behind-reverse-proxy",
			site: "vercel.com",
			series: "FDE Field Notes",
		},
	},
];

/** External entries first, then native entries, each newest first. */
export function feedOrder(): DumpEntry[] {
	return [...DUMP.filter((entry) => entry.external), ...DUMP.filter((entry) => !entry.external)];
}

export function dumpBySlug(slug: string): DumpEntry | undefined {
	return DUMP.find((entry) => entry.slug === slug);
}

/** Entries with their own page, newest first. */
export function permalinkEntries(): DumpEntry[] {
	return DUMP.filter((entry) => entry.permalink);
}

function blockText(block: Block): string {
	switch (block.type) {
		case "ul":
		case "ol":
			return block.items.join(" ");
		case "code":
			return block.code;
		default:
			return block.text;
	}
}

function wordCount(entry: Pick<DumpEntry, "body">): number {
	return entry.body
		.map(blockText)
		.join(" ")
		.split(/\s+/)
		.filter(Boolean).length;
}

/** Words / 220 (code included), rounded up, at least 1. */
export function readingMinutes(entry: Pick<DumpEntry, "body">): number {
	return Math.max(1, Math.ceil(wordCount(entry) / 220));
}

/** Neighbours among permalink entries only: `newer` was published after this one, `older` before. */
export function adjacentPermalinks(slug: string): { newer: DumpEntry | null; older: DumpEntry | null } {
	const entries = permalinkEntries();
	const index = entries.findIndex((entry) => entry.slug === slug);
	if (index === -1) return { newer: null, older: null };
	return { newer: entries[index - 1] ?? null, older: entries[index + 1] ?? null };
}
