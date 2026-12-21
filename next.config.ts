import type { NextConfig } from "next";

const wantsMarkdown = [{ type: "header" as const, key: "accept", value: "(.*)text/markdown(.*)" }];
const PAGE = ":path((?!(?:md|_next|_vercel)(?:/|$)|(?:.*/)?(?:opengraph|twitter)-image)(?:.*/)?[^./]+)";

const nextConfig: NextConfig = {
	agentRules: false,
	experimental: { agentUpgrade: false },
	async redirects() {
		return [
			{ source: "/prototypes/showcase", destination: "/", permanent: true },
			{ source: "/prototypes/showcase/:path*", destination: "/:path*", permanent: true },
		];
	},
	async rewrites() {
		return {
			beforeFiles: [
				{ source: "/", has: wantsMarkdown, destination: "/md" },
				{ source: `/${PAGE}`, has: wantsMarkdown, destination: "/md/:path" },
			],
			// The llmstxt.org convention: a page's Markdown at its URL plus .md (index.md for the home page).
			afterFiles: [
				{ source: "/index.md", destination: "/md" },
				{ source: `/${PAGE}\\.md`, destination: "/md/:path" },
			],
			fallback: [],
		};
	},
	async headers() {
		const alternate = (path: string) => ({
			missing: wantsMarkdown,
			headers: [{ key: "Link", value: `<${path}>; rel="alternate"; type="text/markdown"` }],
		});
		return [
			{ source: "/", ...alternate("/md") },
			{ source: `/${PAGE}`, ...alternate("/md/:path") },
		];
	},
};

export default nextConfig;
