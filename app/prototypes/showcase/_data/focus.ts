// The home sections after the hero, shared by the page and its Markdown twin. Only what this repo shows.
import { BASE } from "../_lib/site";
import { DUMP } from "./dump";

const speedInsights = DUMP.find((entry) => entry.slug === "speed-insights-behind-reverse-proxy")?.external;

export const FOCUS = {
	agentsTitle: "AI agents and software factories",
	agentsLead: "I build them at Vercel with customer teams. Coding agents take a spec to a pull request that people review.",
	commerceTitle: "Next.js e-commerce",
	commerceLead: "I spent five years moving Virgin Experience Days’ storefronts from .NET and PHP to Next.js. I was also a core contributor to Blazity’s open-source enterprise-commerce.",
	webTitle: "SEO, AEO and web performance",
};

/** The links under the first two focus sections, for the page and its Markdown twin. Paths are below BASE. */
export const FOCUS_LINKS = {
	agents: [{ label: "The work at Vercel", path: "/projects/vercel" }],
	commerce: [
		{ label: "The work at Virgin Experience Days", path: "/projects/virgin-experience-days" },
		{ label: "enterprise-commerce", path: "/projects/enterprise-commerce" },
	],
};

export type WebTopic = {
	id: string;
	title: string;
	aside?: string;
	line: string;
	link?: { label: string; href: string; external?: boolean };
};

export const WEB_TOPICS: WebTopic[] = [
	{
		id: "seo",
		title: "SEO",
		line: "At Virgin Experience Days the site reached #1 on Google for “spa days” for the first time. Every page on this site carries JSON-LD structured data and its own Open Graph image.",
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
		title: "Web performance",
		line: "At Virgin Experience Days the US storefront came to respond faster and serve smaller pages. At Vercel I wrote up how to run Speed Insights behind a reverse proxy.",
		link: speedInsights ? { label: `Read it on ${speedInsights.site}`, href: speedInsights.href, external: true } : undefined,
	},
];
