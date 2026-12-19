import type { MetadataRoute } from "next";

/**
 * robots.txt for the whole domain. Everything stays crawlable, the prototypes included: a crawler has to fetch a
 * page to read its noindex, so blocking a prototype here would keep it findable by links instead of hiding it.
 * No sitemap is named until the showcase is promoted. See docs/decisions/indexing.md.
 */
export default function robots(): MetadataRoute.Robots {
	return { rules: [{ userAgent: "*", allow: "/" }] };
}
