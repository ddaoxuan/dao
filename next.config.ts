import type { NextConfig } from "next";

const SHOWCASE = "/prototypes/showcase";
/** Requests that ask for Markdown (agents send e.g. `Accept: text/markdown, text/html, *\/*`). */
const wantsMarkdown = [{ type: "header" as const, key: "accept", value: "(.*)text/markdown(.*)" }];
/** Page paths below the showcase: everything except the Markdown routes themselves, llms.txt and OG images. */
const PAGE = ":path((?!md(?:/|$)|llms\\.txt$|(?:.*/)?(?:opengraph|twitter)-image)(?:.*/)?[^./]*)";

const nextConfig: NextConfig = {
	async rewrites() {
		return {
			beforeFiles: [
				{ source: SHOWCASE, has: wantsMarkdown, destination: `${SHOWCASE}/md` },
				{ source: `${SHOWCASE}/${PAGE}`, has: wantsMarkdown, destination: `${SHOWCASE}/md/:path` },
			],
			afterFiles: [],
			fallback: [],
		};
	},
	async headers() {
		const alternate = (path: string) => `<${path}>; rel="alternate"; type="text/markdown"`;
		return [
			{ source: SHOWCASE, headers: [{ key: "Link", value: alternate(`${SHOWCASE}/md`) }] },
			{
				source: `${SHOWCASE}/${PAGE}`,
				headers: [{ key: "Link", value: alternate(`${SHOWCASE}/md/:path`) }],
			},
		];
	},
};

export default nextConfig;
