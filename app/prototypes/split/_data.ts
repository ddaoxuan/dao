export const SITE_URL = "https://www.daoxuan.dev";
export const PATH = "/prototypes/split";

export const person = {
	name: "Dawid Daoxuan",
	role: "Forward Deployed Engineer",
	employer: "Vercel",
	city: "London",
	line: "Forward Deployed Engineer at Vercel, based in London. I've spent 5+ years building e-commerce storefronts with Next.js.",
	links: [
		{ label: "X", href: "https://go.daoxuan.dev/x" },
		{ label: "LinkedIn", href: "https://go.daoxuan.dev/linkedin" },
		{ label: "GitHub", href: "https://go.daoxuan.dev/github" },
	],
};

/** The stream's sections, in order. The index on the left is built from this list. */
export const sections = [
	{ id: "open-source", label: "Open source", count: 1 },
	{ id: "projects", label: "Projects", count: 2 },
	{ id: "work", label: "Work", count: 2 },
	{ id: "writing", label: "Writing", count: 3 },
	{ id: "setup", label: "Setup" },
	{ id: "about", label: "About" },
] as const;

export const posts = [
	{
		title: "Fixing Core Web Vitals on product pages",
		date: "2026-03-01",
		summary: "Where LCP and INP go wrong on a busy product page, and the order to fix them in.",
	},
	{
		title: "Caching a large catalogue with ISR",
		date: "2026-01-15",
		summary: "Revalidating tens of thousands of product pages without rebuilding the site.",
	},
	{
		title: "Moving a storefront to Vercel",
		date: "2025-11-20",
		summary: "A migration checklist, from redirects and env vars to the cutover day.",
	},
];

export const photoCredit = {
	label: "D-Kuru",
	href: "https://commons.wikimedia.org/wiki/File:ASUS_ROG_Strix_G15_(G513QY-HQ012T)-top_keyboard_WASD_PNr%C2%B00888.jpg",
	licence: "CC BY-SA 4.0",
};
