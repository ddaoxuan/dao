// JSON-LD for every showcase page, built from the same _data/ the page renders. One @graph per page:
// the WebSite and the Person (by @id, so every page names the same person), then the page itself.
// Facts only, as on the page. No address or location of any kind.

import { DUMP, permalinkEntries } from "../_data/dump";
import type { DumpEntry } from "../_data/dump-types";
import { type Entry, entryPath, entryTitle } from "../_data/entries";
import { ABOUT_PAGE, DUMP_PAGE, PROJECTS_PAGE } from "../_data/pages";
import { PROFILE, SAME_AS } from "../_data/profile";
import { HOME_DESCRIPTION, HOME_TITLE, SITE_NAME } from "./metadata";
import { absolute } from "./site";

type Node = Record<string, unknown>;

const HOME = absolute("");
export const PERSON_ID = `${HOME}#person`;
export const WEBSITE_ID = `${HOME}#website`;
const LANGUAGE = "en-GB";

/** What he works on, as the home page's focus sections and the about page say it. */
const KNOWS_ABOUT = [
	"AI agents",
	"Software factories",
	"Agentic engineering",
	"Next.js",
	"E-commerce",
	"SEO",
	"Answer engine optimisation",
	"Web performance",
];

const VERCEL = { "@type": "Organization", name: "Vercel", url: "https://vercel.com" };
const PERSON_REF = { "@id": PERSON_ID };

function personNode(): Node {
	return {
		"@type": "Person",
		"@id": PERSON_ID,
		name: PROFILE.name,
		url: HOME,
		image: PROFILE.portrait,
		jobTitle: PROFILE.role,
		worksFor: VERCEL,
		knowsAbout: KNOWS_ABOUT,
		sameAs: SAME_AS,
	};
}

function websiteNode(): Node {
	return {
		"@type": "WebSite",
		"@id": WEBSITE_ID,
		url: HOME,
		name: SITE_NAME,
		description: HOME_DESCRIPTION,
		inLanguage: LANGUAGE,
		author: PERSON_REF,
		publisher: PERSON_REF,
	};
}

function graph(...nodes: Node[]): Node {
	return { "@context": "https://schema.org", "@graph": [websiteNode(), personNode(), ...nodes] };
}

/** The page node every page shares: its URL, name, language and the site it belongs to. */
function page(type: string, path: string, name: string, description: string, extra: Node = {}): Node {
	const url = absolute(path);
	return {
		"@type": type,
		"@id": url,
		url,
		name,
		description,
		inLanguage: LANGUAGE,
		isPartOf: { "@id": WEBSITE_ID },
		...extra,
	};
}

function breadcrumb(trail: { name: string; path: string }[]): Node {
	return {
		"@type": "BreadcrumbList",
		itemListElement: trail.map((step, i) => ({
			"@type": "ListItem",
			position: i + 1,
			name: step.name,
			item: absolute(step.path),
		})),
	};
}

export function homeLd(): Node {
	return graph(page("WebPage", "", HOME_TITLE, HOME_DESCRIPTION, { about: PERSON_REF, mainEntity: PERSON_REF }));
}

export function aboutLd(): Node {
	return graph(page("ProfilePage", "/about", ABOUT_PAGE.title, ABOUT_PAGE.bio[0], { mainEntity: PERSON_REF }));
}

export function projectsLd(entries: Entry[]): Node {
	return graph(
		page("CollectionPage", "/projects", PROJECTS_PAGE.title, PROJECTS_PAGE.lead, {
			author: PERSON_REF,
			mainEntity: {
				"@type": "ItemList",
				itemListElement: entries.map((entry, i) => ({
					"@type": "ListItem",
					position: i + 1,
					name: entryTitle(entry),
					url: absolute(entryPath(entry)),
				})),
			},
		}),
	);
}

/** What a project page is about: the thing itself, with who made it as the page says it. */
function projectSubject(entry: Entry): Node | null {
	if (entry.kind === "work") {
		return entry.company
			? { "@type": "Organization", name: entry.company, ...(entry.links[0] ? { url: entry.links[0].href } : {}) }
			: null;
	}
	const repo = entry.links.find((link) => link.href.startsWith("https://github.com/"))?.href;
	const live = entry.links.find((link) => !link.href.startsWith("https://github.com/"))?.href;
	// An owner (e.g. "Blazity/") means someone else's project he contributes to; otherwise it's his.
	const owner = entry.owner?.replace(/\/$/, "");
	return {
		"@type": repo ? "SoftwareSourceCode" : "CreativeWork",
		name: entryTitle(entry),
		description: entry.summary,
		...(live ? { url: live } : {}),
		...(repo ? { codeRepository: repo } : {}),
		...(owner ? { author: { "@type": "Organization", name: owner }, contributor: PERSON_REF } : { author: PERSON_REF }),
	};
}

export function entryLd(entry: Entry): Node {
	const subject = projectSubject(entry);
	const published =
		entry.kind === "work" && entry.published?.length
			? entry.published.map((piece) => ({
					"@type": "Article",
					headline: piece.title,
					url: piece.href,
					datePublished: piece.date,
					author: PERSON_REF,
					publisher: piece.site === "vercel.com" ? VERCEL : { "@type": "Organization", name: piece.site },
				}))
			: null;
	return graph(
		page("WebPage", entryPath(entry), entryTitle(entry), entry.summary, {
			author: PERSON_REF,
			...(subject ? { about: subject } : {}),
			...(published ? { hasPart: published } : {}),
			breadcrumb: breadcrumb([
				{ name: SITE_NAME, path: "" },
				{ name: PROJECTS_PAGE.title, path: "/projects" },
				{ name: entryTitle(entry), path: entryPath(entry) },
			]),
		}),
	);
}

/** A note with its own page: a BlogPosting, its date as the page prints it. */
function posting(entry: DumpEntry): Node {
	const path = `/dump/${entry.slug}`;
	return {
		"@type": "BlogPosting",
		headline: entry.title,
		description: entry.summary,
		datePublished: entry.date,
		url: absolute(path),
		author: PERSON_REF,
	};
}

export function dumpLd(): Node {
	return graph(
		page("CollectionPage", "/dump", DUMP_PAGE.title, DUMP_PAGE.description, {
			author: PERSON_REF,
			hasPart: [
				...DUMP.filter((entry) => entry.external).map((entry) => ({
					"@type": "Article",
					headline: entry.title,
					description: entry.summary,
					datePublished: entry.date,
					url: entry.external?.href,
					author: PERSON_REF,
					publisher:
						entry.external?.site === "vercel.com" ? VERCEL : { "@type": "Organization", name: entry.external?.site },
				})),
				...permalinkEntries().map(posting),
			],
		}),
	);
}

export function noteLd(entry: DumpEntry): Node {
	const path = `/dump/${entry.slug}`;
	return graph(
		{
			...posting(entry),
			"@id": absolute(path),
			mainEntityOfPage: absolute(path),
			isPartOf: { "@id": WEBSITE_ID },
			inLanguage: LANGUAGE,
			keywords: entry.tags,
			image: absolute(`${path}/opengraph-image`),
			publisher: PERSON_REF,
		},
		breadcrumb([
			{ name: SITE_NAME, path: "" },
			{ name: DUMP_PAGE.title, path: "/dump" },
			{ name: entry.title, path },
		]),
	);
}
