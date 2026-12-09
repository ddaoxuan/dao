// The home sections after the hero, shared by the page and its Markdown twin. Only what this repo shows.
import type { AccentShape } from "../_heroes/v3-accent";
import { BASE } from "../_lib/site";
import { DUMP } from "./dump";

const speedInsights = DUMP.find((entry) => entry.slug === "speed-insights-behind-reverse-proxy")?.external;

export const FOCUS = {
	agentsTitle: "AI agents and software factories",
	agentsLead: "I build them at Vercel with customer teams. Coding agents take a spec to a pull request that people review.",
	commerceTitle: "Next.js e-commerce",
	webTitle: "SEO, AEO and web performance",
};

export type WebTopic = {
	id: string;
	/** The row's dot shape. None: the row is text only, and the follower keeps the shape before it. */
	shape?: AccentShape;
	title: string;
	aside?: string;
	line: string;
	link?: { label: string; href: string; external?: boolean };
};

export const WEB_TOPICS: WebTopic[] = [
	{
		id: "seo",
		shape: "search",
		title: "SEO",
		line: "Every page on this site carries JSON-LD structured data and its own Open Graph image.",
	},
	{
		id: "aeo",
		title: "AEO",
		aside: "answer-engine optimisation",
		line: "Every page on this site answers Accept: text/markdown with Markdown built from the same data, and the site serves an llms.txt.",
		link: { label: "/llms.txt", href: `${BASE}/llms.txt` },
	},
	{
		id: "perf",
		shape: "gauge",
		title: "Web performance",
		line: "Fast storefront pages were my focus at Virgin Experience Days. At Vercel I wrote up how to run Speed Insights behind a reverse proxy.",
		link: speedInsights ? { label: `Read it on ${speedInsights.site}`, href: speedInsights.href, external: true } : undefined,
	},
];
