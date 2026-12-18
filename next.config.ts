import type { NextConfig } from "next";

const SHOWCASE = "/prototypes/showcase";
/** Requests that ask for Markdown (agents send e.g. `Accept: text/markdown, text/html, *\/*`). */
const wantsMarkdown = [{ type: "header" as const, key: "accept", value: "(.*)text/markdown(.*)" }];
/** Page paths below the showcase: everything except the Markdown routes themselves, files with an extension (llms.txt, sitemap.xml) and OG images. */
const PAGE = ":path((?!md(?:/|$)|(?:.*/)?(?:opengraph|twitter)-image)(?:.*/)?[^./]*)";

const nextConfig: NextConfig = {
	// The link previews (app/prototypes/showcase/_lib/og.tsx) read Geist from the geist package at render time.
	outputFileTracingIncludes: {
		[`${SHOWCASE}/**/opengraph-image*`]: ["./node_modules/geist/dist/fonts/geist-sans/*.ttf", "./node_modules/geist/dist/fonts/geist-mono/*.ttf"],
	},
	async rewrites() {
		return {
			beforeFiles: [
				{ source: SHOWCASE, has: wantsMarkdown, destination: `${SHOWCASE}/md` },
				{ source: `${SHOWCASE}/${PAGE}`, has: wantsMarkdown, destination: `${SHOWCASE}/md/:path` },
			],
			// The llmstxt.org convention: a page's Markdown at its URL plus .md (index.md for the home page).
			afterFiles: [
				{ source: `${SHOWCASE}/index.md`, destination: `${SHOWCASE}/md` },
				{ source: `${SHOWCASE}/:path((?:.*/)?[^./]+)\\.md`, destination: `${SHOWCASE}/md/:path` },
			],
			fallback: [],
		};
	},
	async headers() {
		// Prototypes stay out of search until one is promoted. The header covers what a meta tag can't:
		// the Markdown twins, llms.txt and the card images. No robots.txt Disallow, or crawlers never see it.
		const noindex = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];
		// A page and its Markdown share a URL, so caches must key on Accept. (Vercel applies these headers; a local
		// `next start` replaces Vary with its own router headers.)
		const vary = { key: "Vary", value: "Accept" };
		// The HTML names its Markdown twin. A negotiated response is the twin itself, which names the page as canonical.
		const alternate = (path: string) => ({
			missing: wantsMarkdown,
			headers: [{ key: "Link", value: `<${path}>; rel="alternate"; type="text/markdown"` }],
		});
		return [
			{ source: "/prototypes", headers: noindex },
			{ source: "/prototypes/:path*", headers: noindex },
			{ source: SHOWCASE, headers: [vary] },
			{ source: `${SHOWCASE}/${PAGE}`, headers: [vary] },
			{ source: `${SHOWCASE}/md/:path*`, headers: [vary] },
			{ source: SHOWCASE, ...alternate(`${SHOWCASE}/md`) },
			{ source: `${SHOWCASE}/${PAGE}`, ...alternate(`${SHOWCASE}/md/:path`) },
		];
	},
};

export default nextConfig;
