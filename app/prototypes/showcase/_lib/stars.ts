import type { ProjectEntry } from "../_data/types";

export type Stars = NonNullable<ProjectEntry["stars"]>;

/** "708 stars on GitHub": the one phrase the badge, its accessible name and the Markdown share. */
export function starsPhrase(stars: Stars): string {
	return `${stars.count.toLocaleString("en-GB")} stars on GitHub`;
}
