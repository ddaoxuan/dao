import { type ContributionDay, parseContributions } from "./v1-contributions-parse";
import snapshot from "./v1-contributions.snapshot.json";

export type { ContributionDay };

export const GITHUB_USER = "ddaoxuan";
const SOURCE = `https://github.com/users/${GITHUB_USER}/contributions`;

/** A real calendar has 365 or so days; anything far short means the markup changed. */
const MIN_DAYS = 300;

/**
 * His public GitHub contribution calendar for the last 12 months, revalidated daily.
 * Falls back to the committed snapshot (taken from the same page) on any failure.
 */
export async function getContributions(): Promise<ContributionDay[]> {
	try {
		const res = await fetch(SOURCE, {
			next: { revalidate: 86400 },
			headers: { accept: "text/html" },
			signal: AbortSignal.timeout(5000),
		});
		if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
		const days = parseContributions(await res.text());
		if (days.length < MIN_DAYS) throw new Error(`Parsed only ${days.length} days`);
		return days;
	} catch {
		return snapshot as ContributionDay[];
	}
}
