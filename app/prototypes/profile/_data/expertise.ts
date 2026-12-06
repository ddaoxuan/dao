// Areas of expertise, described as depth of knowledge, never as offers.

export type Area = { id: string; name: string; summary: string };

export const areas: Area[] = [
	{
		id: "performance",
		name: "Next.js performance",
		summary:
			"Finding why a page is slow and fixing it, measured with Core Web Vitals from real users.",
	},
	{
		id: "commerce",
		name: "Commerce storefronts",
		summary: "Product, listing, cart and checkout pages, built with Next.js for speed.",
	},
	{
		id: "platform",
		name: "The Vercel platform",
		summary: "Rendering, caching and migrations, worked through hands-on with engineering teams.",
	},
];

/** Draft principles; the owner confirms or rewrites them in his own words. */
export const principles = [
	{ title: "Measure real users", detail: "Field data decides what to fix; the lab only reproduces it." },
	{ title: "Ship less JavaScript", detail: "Render on the server and hydrate only what people touch." },
	{ title: "Cache on purpose", detail: "Every route states how it renders and when it revalidates." },
	{ title: "Write it down", detail: "Each change keeps its reasoning, so the team owns it after." },
];

export const skills = [
	"Next.js",
	"React",
	"Vercel",
	"Core Web Vitals",
	"Rendering and caching",
	"E-commerce storefronts",
];
