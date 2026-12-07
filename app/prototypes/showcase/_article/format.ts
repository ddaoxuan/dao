const LONG = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const SHORT = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });

/** "2026-11-20" to "20 November 2026". */
export function formatDate(iso: string): string {
	return LONG.format(new Date(`${iso}T00:00:00Z`));
}

/** "2026-11-20" to "20 Nov 2026", for the fixed date column in lists. */
export function formatShortDate(iso: string): string {
	return SHORT.format(new Date(`${iso}T00:00:00Z`));
}

export function readingLabel(minutes: number): string {
	return `${minutes} min read`;
}
