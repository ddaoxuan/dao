/** One day from the GitHub contribution calendar. */
export type ContributionDay = { date: string; count: number; level: number };

const DAY_CELL = /<td\b[^>]*\bdata-date="(\d{4}-\d{2}-\d{2})"[^>]*>/g;
const TOOLTIP = /<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g;

function attr(tag: string, name: string): string | undefined {
	return new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1];
}

/** "5 contributions on …", "1 contribution on …", "1,204 contributions on …" or "No contributions on …". */
export function countFromLabel(label: string): number | undefined {
	const text = label.trim();
	if (/^No contributions\b/i.test(text)) return 0;
	const match = /^([\d,]+)\s+contributions?\b/i.exec(text);
	return match ? Number(match[1].replace(/,/g, "")) : undefined;
}

/**
 * Parses the public calendar HTML from github.com/users/<name>/contributions.
 * Day cells carry data-date and data-level; the count lives in the <tool-tip for="<cell id>">.
 */
export function parseContributions(html: string): ContributionDay[] {
	const counts = new Map<string, number>();
	for (const [, id, label] of html.matchAll(TOOLTIP)) {
		const count = countFromLabel(label);
		if (count !== undefined) counts.set(id, count);
	}

	const days: ContributionDay[] = [];
	for (const [tag, date] of html.matchAll(DAY_CELL)) {
		const id = attr(tag, "id");
		const level = Number(attr(tag, "data-level") ?? "0");
		const count = id ? counts.get(id) : undefined;
		if (count === undefined) continue;
		days.push({ date, count, level: Number.isFinite(level) ? Math.max(0, Math.min(4, level)) : 0 });
	}
	return days.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}
