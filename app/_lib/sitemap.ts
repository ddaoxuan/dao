import type { MetadataRoute } from "next";

import { permalinkEntries } from "../_data/dump";
import { ENTRIES, entryPath } from "../_data/entries";
import { absolute } from "./site";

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
