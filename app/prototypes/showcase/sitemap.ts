import type { MetadataRoute } from "next";

import { permalinkEntries } from "./_data/dump";
import { ENTRIES, entryPath } from "./_data/entries";
import { INDEXED, absolute } from "./_lib/site";

/**
 * Every showcase page, as the sitemap will list them once the showcase is promoted. A note carries its date as
 * lastModified; the other pages have no date of their own to give.
 */
export function sitemapEntries(): MetadataRoute.Sitemap {
	return [
		{ url: absolute("") },
		{ url: absolute("/projects") },
		...ENTRIES.map((entry) => ({ url: absolute(entryPath(entry)) })),
		{ url: absolute("/about") },
		{ url: absolute("/dump") },
		...permalinkEntries().map((entry) => ({ url: absolute(`/dump/${entry.slug}`), lastModified: entry.date })),
	];
}

/** Empty while the showcase stays out of search (INDEXED in _lib/site.ts), so no sitemap lists a prototype page. */
export default function sitemap(): MetadataRoute.Sitemap {
	return INDEXED ? sitemapEntries() : [];
}
