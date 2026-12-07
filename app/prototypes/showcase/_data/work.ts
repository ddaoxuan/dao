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
		summary:
			"Full time on agents. I build agents and software factories with customer teams, and keep up with agentic engineering practice.",
		facts: [
			{ term: "Role", detail: "Forward Deployed Engineer" },
			{ term: "Based in", detail: "London" },
			{ term: "Focus", detail: "Agents and software factories" },
		],
		context: [
			"I work full time on agents as a Forward Deployed Engineer, embedded with customer teams.",
			"The work is implementing software factories for customers, and staying on top of how agentic engineering is practised.",
		],
		owned: null,
		built: null,
		impact: null,
		stack: ["Vercel", "Next.js"],
		links: [{ label: "vercel.com", href: "https://vercel.com" }],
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
		title: "Earlier e-commerce roles",
		role: null,
		company: null,
		current: false,
		period: null,
		summary: "The roles before, building e-commerce storefronts. Details to come.",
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
