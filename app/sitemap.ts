import type { MetadataRoute } from "next";

import { INDEXED } from "./_lib/site";
import { sitemapEntries } from "./_lib/sitemap";

export default function sitemap(): MetadataRoute.Sitemap {
	return INDEXED ? sitemapEntries() : [];
}
