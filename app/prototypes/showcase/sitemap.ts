import type { MetadataRoute } from "next";

import { permalinkEntries } from "./_data/dump";
import { ENTRIES, entryPath } from "./_data/entries";
import { absolute } from "./_lib/site";

/**
 * Every showcase page. robots.txt points crawlers here only once INDEXED is true (see _lib/site.ts); until then
 * the pages are noindex and nothing links to this file. A note carries its date as lastModified; the other pages
 * have no date of their own to give.
 */
export default function sitemap(): MetadataRoute.Sitemap {
	return [
		{ url: absolute("") },
		{ url: absolute("/projects") },
		...ENTRIES.map((entry) => ({ url: absolute(entryPath(entry)) })),
		{ url: absolute("/about") },
		{ url: absolute("/dump") },
		...permalinkEntries().map((entry) => ({ url: absolute(`/dump/${entry.slug}`), lastModified: entry.date })),
	];
}
