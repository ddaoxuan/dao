const DATE = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** "2026-11-20" to "20 November 2026". */
export function formatDate(iso: string): string {
	return DATE.format(new Date(`${iso}T00:00:00Z`));
}

export function readingLabel(minutes: number): string {
	return `${minutes} min read`;
}
