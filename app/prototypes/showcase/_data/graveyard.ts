/**
 * Things I started and never shipped. Each one: what it was going to be, the year it started,
 * and why it stopped, in my words. Empty until the owner names them; the page shows a blank till then.
 */
export type Grave = {
	name: string;
	/** What it was going to be, one line. */
	what: string;
	/** The year it was started, e.g. "2024". */
	started: string;
	/** Why it stopped, one line. */
	cause: string;
	/** The repo, when it is public. */
	href?: string;
};

export const GRAVEYARD: Grave[] = [];
