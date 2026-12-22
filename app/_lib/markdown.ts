// Each page as Markdown, served to agents that ask for it (Accept: text/markdown) and under /md. Built on the server from the same data the page renders.

import { GRAVEYARD } from "../_data/graveyard";
import { DUMP, KIND_LABEL, dumpBySlug, feedOrder, permalinkEntries } from "../_data/dump";
import type { Block, DumpEntry } from "../_data/dump-types";
import {
	ENTRIES,
	type Entry,
	employer,
	entryBySlug,
	entryPath,
	entryTitle,
	entryWhen,
	hasPage,
	positionLine,
	timeline,
	workDates,
	workTenure,
} from "../_data/entries";
import { FOCUS, FOCUS_LINKS, WEB_TOPICS } from "../_data/focus";
import { ABOUT_PAGE, DUMP_PAGE, HOME_PAGE, LLMS_GUIDE, PROJECTS_PAGE } from "../_data/pages";
import { PROFILE, SOCIAL } from "../_data/profile";
import { HOME_BUILT, OPEN_SOURCE, SIDE_PROJECTS, STARTUPS } from "../_data/projects";
import type { ProjectEntry, WorkEntry } from "../_data/types";
import { starsPhrase } from "./stars";
import { WORK } from "../_data/work";
import { BASE, absolute, markdownHref, SITE_URL } from "./site";

/** Joins sections with one blank line between them and a trailing newline. */
function doc(parts: (string | null | false | undefined)[]): string {
	return `${parts
		.filter((part): part is string => Boolean(part))
		.join("\n\n")
		.trim()}\n`;
}

function list(items: string[], ordered = false): string {
	return items.map((item, i) => `${ordered ? `${i + 1}.` : "-"} ${item}`).join("\n");
}

function entryLine(entry: Entry): string {
	const stars = entry.kind === "project" && entry.stars ? ` (${starsPhrase(entry.stars)})` : "";
	const name = hasPage(entry) ? `[${entryTitle(entry)}](${absolute(entryPath(entry))})` : entryTitle(entry);
	return `${name}: ${entry.summary}${stars}`;
}

/** A project's facts for its Markdown meta list: its label, its years, the star count, then its own facts. */
export function projectMeta(entry: ProjectEntry): string[] {
	// The page leaves out the Site fact (its live link says it), so the twin does too.
	const facts = entry.facts.filter((fact) => fact.term !== "Site");
	return [
		entry.label,
		entry.period,
		entry.stars ? `${starsPhrase(entry.stars)}: ${entry.stars.href}` : null,
		...facts.map((fact) => `${fact.term}: ${fact.detail}`),
	].filter((item): item is string => Boolean(item));
}

function dumpLine(entry: DumpEntry): string {
	const target = entry.external
		? entry.external.href
		: absolute(entry.permalink ? `/dump/${entry.slug}` : `/dump#${entry.slug}`);
	const kind = entry.external ? `published on ${entry.external.site}` : KIND_LABEL[entry.kind];
	return `[${entry.title}](${target}) (${entry.date}, ${kind})`;
}

export function blocksToMarkdown(blocks: Block[]): string {
	return blocks
		.map((block) => {
			switch (block.type) {
				case "p":
					return block.text;
				case "h2":
					return `## ${block.text}`;
				case "h3":
					return `### ${block.text}`;
				case "ul":
					return list(block.items);
				case "ol":
					return list(block.items, true);
				case "code":
					return `${block.filename ? `\`${block.filename}\`\n\n` : ""}\`\`\`${block.lang}\n${block.code}\n\`\`\``;
				case "quote":
					return `> ${block.text}`;
			}
		})
		.join("\n\n");
}

export function homeMarkdown(): string {
	const latest = feedOrder().slice(0, 4);
	const commerceStars = OPEN_SOURCE.filter((entry) => entry.stars)
		.map((entry) => `${entry.owner ?? ""}${entry.title} has ${starsPhrase(entry.stars!)}.`)
		.join(" ");
	return doc([
		`# ${PROFILE.name}`,
		`${PROFILE.tagline}\n\n${PROFILE.lead}`,
		`## ${FOCUS.agentsTitle}`,
		FOCUS.agentsLead,
		list(FOCUS_LINKS.agents.map((link) => `[${link.label}](${absolute(link.path)})`)),
		`## ${FOCUS.commerceTitle}`,
		[FOCUS.commerceLead, commerceStars].filter(Boolean).join(" "),
		list(FOCUS_LINKS.commerce.map((link) => `[${link.label}](${absolute(link.path)})`)),
		`## ${FOCUS.webTitle}`,
		list(
			WEB_TOPICS.map(
				(topic) =>
					`${topic.title}${topic.aside ? ` (${topic.aside})` : ""}: ${topic.line}${topic.link ? ` ${topic.link.external ? topic.link.href : absolute(topic.link.href.replace(BASE, ""))}` : ""}`,
			),
		),
		`## ${HOME_PAGE.builtTitle}`,
		HOME_PAGE.builtLead,
		list(HOME_BUILT.map((entry) => `${entryLine(entry)} (${entry.label})`)),
		`## ${HOME_PAGE.dumpTitle}`,
		HOME_PAGE.dumpLead,
		list(latest.map(dumpLine)),
		`The whole dump: ${absolute("/dump")}`,
		"## About",
		HOME_PAGE.about,
		`More: ${absolute("/about")}`,
		"## Elsewhere",
		list(SOCIAL.map((link) => `${link.label}: ${link.canonical}`)),
	]);
}

export function projectsMarkdown(): string {
	return doc([
		`# ${PROJECTS_PAGE.title}`,
		PROJECTS_PAGE.lead,
		"## Work",
		list(WORK.map((entry) => `${entryLine(entry)} (${entryWhen(entry)}, ${workTenure(entry)})`)),
		"## Open source",
		list(OPEN_SOURCE.map(entryLine)),
		"## Startup",
		list(STARTUPS.map((entry) => `${entryLine(entry)} (${entry.label})`)),
		"## Side projects",
		list(SIDE_PROJECTS.map((entry) => `${entryLine(entry)} (${entry.label})`)),
		"## Graveyard",
		list(GRAVEYARD),
	]);
}

/** A case-study section, or nothing when there is nothing real to say yet: the page leaves it out too. */
function section(title: string, body: string | null): string | null {
	return body ? `## ${title}\n\n${body}` : null;
}

/** A role's Markdown meta list: its dates, the employer, and its terms or, for more than one title, each position. */
function workMeta(entry: WorkEntry): string[] {
	const positions = entry.positions.length > 1 ? entry.positions.map(positionLine) : [entry.positions[0].terms];
	return [`${workDates(entry)} (${workTenure(entry)})`, employer(entry), ...positions];
}

function publishedLine(piece: NonNullable<WorkEntry["published"]>[number]): string {
	const meta = [piece.series, piece.site, piece.date].filter(Boolean).join(", ");
	return `[${piece.title}](${piece.href}) (${meta})`;
}

export function entryMarkdown(entry: Entry): string {
	const meta = entry.kind === "work" ? workMeta(entry) : projectMeta(entry);
	const published =
		entry.kind === "work" && entry.published?.length
			? list([...entry.published].sort((a, b) => b.date.localeCompare(a.date)).map(publishedLine))
			: null;
	return doc([
		`# ${entryTitle(entry)}`,
		entry.summary,
		list(meta.filter((item): item is string => Boolean(item))),
		entry.links.length ? list(entry.links.map((link) => `[${link.label}](${link.href})`)) : null,
		section("Context", entry.context?.length ? entry.context.join("\n\n") : null),
		section("What I owned", entry.owned?.length ? list(entry.owned) : null),
		section("What I built", entry.built?.length ? list(entry.built, true) : null),
		section("Impact", entry.impact?.length ? list(entry.impact) : null),
		section("Published", published),
		`Source: ${absolute(entryPath(entry))}`,
	]);
}

export function aboutMarkdown(): string {
	return doc([
		`# ${ABOUT_PAGE.title}`,
		...ABOUT_PAGE.bio,
		"## Experience",
		list(
			timeline().map(({ entry, position, when }) => {
				const name = `${position.title}, ${employer(entry)}`;
				return `${hasPage(entry) ? `[${name}](${absolute(entryPath(entry))})` : name} (${when})`;
			}),
		),
		"## Elsewhere",
		list(SOCIAL.map((link) => `${link.label}: ${link.canonical}`)),
	]);
}

function feedEntry(entry: DumpEntry): string {
	const kind = entry.external ? entry.external.site : KIND_LABEL[entry.kind];
	const head = `## ${entry.title}\n\n${entry.date}, ${kind}`;
	if (entry.external) {
		return `${head}\n\n${entry.summary ?? ""}\n\nPublished on ${entry.external.site}${entry.external.series ? `, in ${entry.external.series}` : ""}: ${entry.external.href}`;
	}
	if (entry.permalink) {
		return `${head}\n\n${entry.summary ?? ""}\n\nRead the note: ${absolute(`/dump/${entry.slug}`)}`;
	}
	const link = entry.link ? `[${entry.link.label}](${entry.link.href})\n\n` : "";
	return `${head}\n\n${link}${blocksToMarkdown(entry.body)}`;
}

export function dumpMarkdown(): string {
	return doc([`# ${DUMP_PAGE.title}`, DUMP_PAGE.lead, ...feedOrder().map(feedEntry)]);
}

export function dumpEntryMarkdown(entry: DumpEntry): string {
	return doc([
		`# ${entry.title}`,
		entry.summary,
		`${entry.date}, by ${PROFILE.name}`,
		blocksToMarkdown(entry.body),
		`Source: ${absolute(`/dump/${entry.slug}`)}`,
	]);
}

/**
 * The Markdown for a route below BASE, as segments ([] is home, ["dump", slug] a note), or null when there is none.
 * Serves content negotiation: each page as Markdown, for agents sending Accept: text/markdown.
 */
export function markdownFor(segments: string[]): string | null {
	const [section, slug, ...rest] = segments;
	if (rest.length) return null;
	if (!section) return homeMarkdown();
	if (section === "projects") {
		if (!slug) return projectsMarkdown();
		const entry = entryBySlug(slug);
		return entry ? entryMarkdown(entry) : null;
	}
	if (section === "about") return slug ? null : aboutMarkdown();
	if (section === "dump") {
		if (!slug) return dumpMarkdown();
		const entry = dumpBySlug(slug);
		return entry?.permalink ? dumpEntryMarkdown(entry) : null;
	}
	return null;
}

/** The Markdown an agent gets for a path with no page: what happened, and where the pages are listed. */
export function notFoundMarkdown(segments: string[]): string {
	const path = segments.length ? `/${segments.join("/")}` : "";
	return doc([
		"# Not found",
		`There is no page at ${absolute(path)}.`,
		list([`Every page, as Markdown: ${absolute("/llms.txt")}`, `Home: ${absolute("")}`]),
	]);
}

/** Every route that has a Markdown form, as segments, for static generation. */
export function markdownRoutes(): string[][] {
	return [
		[],
		["projects"],
		...ENTRIES.map((entry) => ["projects", entry.slug]),
		["about"],
		["dump"],
		...permalinkEntries().map((entry) => ["dump", entry.slug]),
	];
}

/** A page's Markdown twin as an absolute URL, for llms.txt. */
function twin(path: string): string {
	return `${SITE_URL}${markdownHref(path)}`;
}

/**
 * The site map for language models, in the llmstxt.org shape: an h1, a one-line summary in a quote, a note on
 * how to read the site, then sections of links. Pages link their Markdown twins; Optional holds what a short
 * context can skip.
 */
export function llmsTxt(): string {
	const published = DUMP.filter((entry) => entry.external);
	const notes = permalinkEntries();
	const projectLine = (entry: Entry, extra = "") =>
		`- ${hasPage(entry) ? `[${entryTitle(entry)}](${twin(entryPath(entry))})` : entryTitle(entry)}${extra}: ${entry.summary}`;
	return doc([
		`# ${PROFILE.name}`,
		`> ${PROFILE.lead} ${PROFILE.tagline}`,
		`Every page on this site is also served as Markdown: send \`Accept: text/markdown\` to the page's URL, or fetch it under ${absolute("/md")}. The links below go straight to the Markdown; each names its page as canonical. All of it in one file: ${absolute("/llms-full.txt")}`,
		`## ${LLMS_GUIDE.title}`,
		"Use it for:",
		list(LLMS_GUIDE.useFor),
		"How to read it:",
		list(LLMS_GUIDE.howTo),
		"## Pages",
		list([
			`[Home](${twin("")}): ${PROFILE.tagline}`,
			`[${PROJECTS_PAGE.title}](${twin("/projects")}): ${PROJECTS_PAGE.lead}`,
			`[${ABOUT_PAGE.title}](${twin("/about")}): ${ABOUT_PAGE.bio[0]}`,
			`[${DUMP_PAGE.title}](${twin("/dump")}): ${DUMP_PAGE.description}`,
		]),
		"## Work",
		WORK.map((entry) => projectLine(entry)).join("\n"),
		"## Open source",
		OPEN_SOURCE.map((entry) => `${projectLine(entry)}${entry.stars ? ` (${starsPhrase(entry.stars)})` : ""}`).join(
			"\n",
		),
		"## Startup",
		STARTUPS.map((entry) => projectLine(entry, ` (${entry.label})`)).join("\n"),
		"## Side projects",
		SIDE_PROJECTS.map((entry) => projectLine(entry, ` (${entry.label})`)).join("\n"),
		"## Published",
		published
			.map(
				(entry) =>
					`- [${entry.title}](${entry.external?.href}) (${entry.external?.series ? `${entry.external.series}, ` : ""}${entry.external?.site}, ${entry.date}): ${entry.summary}`,
			)
			.join("\n"),
		"## Elsewhere",
		list(SOCIAL.map((link) => `[${link.label}](${link.canonical})`)),
		notes.length > 0 && "## Optional",
		notes.length > 0 &&
			list(notes.map((entry) => `[${entry.title}](${twin(`/dump/${entry.slug}`)}): ${entry.summary}`)),
	]);
}

/** Every page's Markdown in one file, for agents that want the whole site in one fetch. */
export function llmsFullTxt(): string {
	const pages = markdownRoutes().map((segments) => markdownFor(segments)?.trim());
	return `${pages.filter(Boolean).join("\n\n---\n\n")}\n`;
}
