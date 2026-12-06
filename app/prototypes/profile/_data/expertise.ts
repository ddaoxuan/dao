// Areas of expertise, described as depth of knowledge rather than offers.

export type Area = {
	id: string;
	name: string;
	/** Answer-first, quotable sentence. */
	summary: string;
	depth: string[];
};

export const areas: Area[] = [
	{
		id: "performance",
		name: "Next.js performance",
		summary:
			"Finding why a Next.js page is slow and fixing it, measured with Core Web Vitals from real users.",
		depth: [
			"Largest Contentful Paint, Interaction to Next Paint and layout shift on content-heavy pages",
			"Server Components, streaming and keeping client JavaScript small",
			"Images, fonts and third-party scripts without regressions",
		],
	},
	{
		id: "commerce",
		name: "Commerce storefronts",
		summary:
			"Building e-commerce storefronts with Next.js, which I have done for more than five years.",
		depth: [
			"Product, listing, cart and checkout pages built for speed and conversion",
			"Large catalogs with static generation, ISR and on-demand revalidation",
			"Headless commerce platforms behind a Next.js frontend",
		],
	},
	{
		id: "platform",
		name: "The Vercel platform",
		summary:
			"Working with teams on Vercel as a Forward Deployed Engineer, from architecture to production.",
		depth: [
			"Rendering and caching strategy across static, ISR and dynamic routes",
			"Migrating existing sites to Vercel route by route",
			"Observability and performance budgets in the deployment workflow",
		],
	},
];

export type Role = { period: string; title: string; org: string; detail: string };

export const timeline: Role[] = [
	{
		period: "TODO: start date to present",
		title: "Forward Deployed Engineer",
		org: "Vercel",
		detail: "Working with teams building on Vercel and Next.js.",
	},
	{
		period: "TODO: dates",
		title: "TODO: earlier role",
		org: "TODO: company",
		detail: "TODO: one line on the storefront work",
	},
	{
		period: "TODO: dates",
		title: "TODO: earlier role",
		org: "TODO: company",
		detail: "TODO: one line on the storefront work",
	},
];

/** Draft principles; the owner confirms or rewrites them in his own words. */
export const principles = [
	{
		title: "Measure real users first",
		detail: "Field data decides what to fix; lab scores help reproduce it.",
	},
	{
		title: "Ship less JavaScript",
		detail: "Server-render by default and hydrate only what people interact with.",
	},
	{
		title: "Cache on purpose",
		detail: "Every route has a stated rendering and revalidation strategy.",
	},
	{
		title: "Leave teams stronger",
		detail: "Changes come with the reasoning written down, so the team owns them.",
	},
];

export const skills = [
	"Next.js (App Router)",
	"React",
	"Vercel",
	"Core Web Vitals",
	"Rendering and caching (SSG, ISR, PPR)",
	"E-commerce storefronts",
];

export const talks = ["TODO: talks and podcasts (or remove this section)"];
export const openSource = ["TODO: open-source projects and contributions"];
export const selectedWork = ["TODO: project 1", "TODO: project 2"];
