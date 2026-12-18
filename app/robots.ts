import type { MetadataRoute } from "next";

import { INDEXED, absolute } from "./prototypes/showcase/_lib/site";

/**
 * robots.txt for the whole domain. Everything stays crawlable, the showcase included: a crawler has to fetch a
 * page to read its noindex, so blocking the prototype here would keep it findable by links instead of hiding it.
 * The showcase's sitemap is listed only once INDEXED (in the showcase's _lib/site.ts) is true.
 * See docs/decisions/indexing.md.
 */
export default function robots(): MetadataRoute.Robots {
	return {
		rules: [{ userAgent: "*", allow: "/" }],
		...(INDEXED ? { sitemap: absolute("/sitemap.xml") } : {}),
	};
}
