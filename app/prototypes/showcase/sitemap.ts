import type { MetadataRoute } from "next";

import { INDEXED } from "./_lib/site";
import { sitemapEntries } from "./_lib/sitemap";

/** Empty while the showcase stays out of search (INDEXED in _lib/site.ts), so no sitemap lists a prototype page. */
export default function sitemap(): MetadataRoute.Sitemap {
	return INDEXED ? sitemapEntries() : [];
}
