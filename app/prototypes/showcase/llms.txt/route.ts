import { DUMP, permalinkEntries } from "../_data/dump";
import { entryPath, entryTitle } from "../_data/entries";
import { PROFILE, SOCIAL } from "../_data/profile";
import { OPEN_SOURCE, SIDE_PROJECTS, STARTUPS } from "../_data/projects";
import { starsPhrase } from "../_lib/stars";
import { WORK } from "../_data/work";
import { absolute } from "../_lib/site";

export const dynamic = "force-static";

/** A plain-text map of the site for language models (llmstxt.org). */
export function GET() {
	const published = DUMP.filter((entry) => entry.external);
	const notes = permalinkEntries();
	const lines = [
		`# ${PROFILE.name}`,
		"",
		`> ${PROFILE.lead} ${PROFILE.tagline}`,
		"",
		"## Work",
		...WORK.map((entry) => `- [${entryTitle(entry)}](${absolute(entryPath(entry))}): ${entry.summary}`),
		"",
		"## Open source",
		...OPEN_SOURCE.map(
			(entry) =>
				`- [${entryTitle(entry)}](${absolute(entryPath(entry))}): ${entry.summary}${entry.stars ? ` (${starsPhrase(entry.stars)})` : ""}`,
		),
		"",
		"## Startup",
		...STARTUPS.map((entry) => `- [${entryTitle(entry)}](${absolute(entryPath(entry))}) (${entry.label}): ${entry.summary}`),
		"",
		"## Side projects",
		...SIDE_PROJECTS.map(
			(entry) => `- [${entryTitle(entry)}](${absolute(entryPath(entry))}) (${entry.label}): ${entry.summary}`,
		),
		"",
		"## Published",
		...published.map(
			(entry) =>
				`- [${entry.title}](${entry.external?.href}) (${entry.external?.series ? `${entry.external.series}, ` : ""}${entry.external?.site}, ${entry.date}): ${entry.summary}`,
		),
		"",
		...(notes.length
			? [
					"## Dump",
					...notes.map((entry) => `- [${entry.title}](${absolute(`/dump/${entry.slug}`)}): ${entry.summary}`),
					"",
				]
			: []),
		"## Elsewhere",
		...SOCIAL.map((link) => `- ${link.label}: ${link.canonical}`),
		"",
	];
	return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
