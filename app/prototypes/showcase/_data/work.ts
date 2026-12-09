import type { WorkEntry } from "./types";

// Only facts from the brief or this repo's history (old bios in app/page.tsx). Everything else is null: "to come".
export const WORK: WorkEntry[] = [
	{
		kind: "work",
		slug: "vercel",
		title: "Vercel",
		role: "Forward Deployed Engineer",
		company: "Vercel",
		current: true,
		period: null,
		summary: "I work with customer teams on AI agents, software factories and Next.js e-commerce.",
		facts: [
			{ term: "Role", detail: "Forward Deployed Engineer" },
			{ term: "Based in", detail: "London" },
			{ term: "Focus", detail: "AI agents, software factories, Next.js e-commerce" },
		],
		context: [
			"As a Forward Deployed Engineer I work alongside customer teams on what they build on Vercel.",
			"Two things run side by side: AI agents and the software factories I implement for customers, and Next.js e-commerce. I also keep up with how agentic engineering is practised.",
		],
		owned: null,
		built: null,
		impact: null,
		stack: ["Vercel", "Next.js"],
		links: [{ label: "vercel.com", href: "https://vercel.com" }],
		published: [
			{
				title: "Set up Speed Insights behind a reverse proxy with multiple Vercel projects",
				href: "https://vercel.com/kb/fde/speed-insights-behind-reverse-proxy",
				site: "vercel.com",
				series: "FDE Field Notes",
				date: "2026-11-19",
			},
		],
		shots: [],
	},
	{
		kind: "work",
		slug: "virgin-experience-days",
		title: "Virgin Experience Days",
		role: "Senior Frontend Developer",
		company: "Virgin Experience Days",
		current: false,
		period: null,
		summary: "Senior frontend developer on an e-commerce site, focused on fast, well-optimised storefront pages built mostly with Next.js.",
		facts: [
			{ term: "Role", detail: "Senior Frontend Developer" },
			{ term: "Focus", detail: "E-commerce performance" },
		],
		context: [
			"Virgin Experience Days sells experience gifts online. I worked on its storefront as a senior frontend developer.",
		],
		owned: null,
		built: null,
		impact: null,
		stack: ["Next.js"],
		links: [{ label: "virginexperiencedays.co.uk", href: "https://www.virginexperiencedays.co.uk" }],
		shots: [],
	},
	{
		kind: "work",
		slug: "earlier",
		title: "Earlier roles",
		role: null,
		company: null,
		current: false,
		period: null,
		summary: "The roles before Virgin Experience Days. Details to come.",
		facts: [],
		context: null,
		owned: null,
		built: null,
		impact: null,
		stack: null,
		links: [],
		shots: [],
	},
];

export function workBySlug(slug: string) {
	return WORK.find((entry) => entry.slug === slug);
}
