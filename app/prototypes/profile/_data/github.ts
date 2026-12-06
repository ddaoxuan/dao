// Public GitHub data for the hero, fetched on the server with ISR. Nothing here
// needs a token. Every fetch degrades to null (the card hides) on any failure:
// no network at build, a rate limit, or a markup change.

export const GITHUB_USER = "ddaoxuan";
const REVALIDATE = 3600;
const TIMEOUT_MS = 4000;

export type ContributionDay = { date: string; level: 0 | 1 | 2 | 3 | 4 };
export type Contributions = {
	/** GitHub's own figure, e.g. "1,308". */
	total: string;
	/** Weeks oldest first, each Sunday to Saturday (some days may be missing at the edges). */
	weeks: (ContributionDay | null)[][];
};

/** Parses github.com/users/<user>/contributions. Exported for tests. */
export function parseContributions(html: string): Contributions | null {
	const total = /([\d,]+)\s+contributions\s+in the last year/.exec(html)?.[1];
	const cell =
		/data-date="(\d{4}-\d{2}-\d{2})"\s+id="contribution-day-component-(\d)-(\d+)"\s+data-level="([0-4])"/g;
	const weeks: (ContributionDay | null)[][] = [];
	for (const m of html.matchAll(cell)) {
		const [, date, row, col, level] = m;
		const week = (weeks[Number(col)] ??= Array(7).fill(null));
		week[Number(row)] = { date, level: Number(level) as ContributionDay["level"] };
	}
	const filled = weeks.filter(Boolean);
	if (!total || filled.length < 4) return null;
	return { total, weeks: filled };
}

export async function getContributions(): Promise<Contributions | null> {
	try {
		const res = await fetch(`https://github.com/users/${GITHUB_USER}/contributions`, {
			next: { revalidate: REVALIDATE },
			signal: AbortSignal.timeout(TIMEOUT_MS),
		});
		if (!res.ok) return null;
		return parseContributions(await res.text());
	} catch {
		return null;
	}
}

export type Activity = { id: string; text: string; repo: string; date: string; url: string };

type GitHubEvent = {
	id: string;
	type: string;
	created_at: string;
	repo: { name: string };
	payload: {
		ref?: string | null;
		ref_type?: string;
		size?: number;
		commits?: unknown[];
		action?: string;
		pull_request?: { number: number; merged?: boolean; html_url?: string };
		release?: { tag_name?: string; html_url?: string };
	};
};

/** Turns one public event into a plain line, or null for types not worth a line. */
export function describeEvent(e: GitHubEvent): Activity | null {
	const repo = e.repo.name;
	const base = { id: e.id, repo, date: e.created_at, url: `https://github.com/${repo}` };
	const p = e.payload;
	switch (e.type) {
		case "PushEvent": {
			const n = p.size ?? p.commits?.length ?? 0;
			if (!n) return { ...base, text: "Pushed to" };
			return { ...base, text: `Pushed ${n} commit${n === 1 ? "" : "s"} to` };
		}
		case "CreateEvent":
			// New repositories only; branch and tag creation is noise on a profile.
			return p.ref_type === "repository" ? { ...base, text: "Created" } : null;
		case "PullRequestEvent": {
			const n = p.pull_request?.number;
			const verb = p.action === "closed" && p.pull_request?.merged ? "Merged" : p.action === "opened" ? "Opened" : null;
			if (!verb || !n) return null;
			return { ...base, text: `${verb} PR #${n} in`, url: p.pull_request?.html_url ?? base.url };
		}
		case "ReleaseEvent":
			return { ...base, text: `Released ${p.release?.tag_name ?? ""} of`.replace(/\s+/g, " "), url: p.release?.html_url ?? base.url };
		case "WatchEvent":
			return { ...base, text: "Starred" };
		case "ForkEvent":
			return { ...base, text: "Forked" };
		default:
			return null;
	}
}

export async function getRecentActivity(limit = 3): Promise<Activity[] | null> {
	try {
		const res = await fetch(`https://api.github.com/users/${GITHUB_USER}/events/public?per_page=30`, {
			headers: { Accept: "application/vnd.github+json" },
			next: { revalidate: REVALIDATE },
			signal: AbortSignal.timeout(TIMEOUT_MS),
		});
		if (!res.ok) return null;
		const events = (await res.json()) as GitHubEvent[];
		const lines = events.map(describeEvent).filter((a): a is Activity => a !== null);
		return lines.length ? lines.slice(0, limit) : null;
	} catch {
		return null;
	}
}
