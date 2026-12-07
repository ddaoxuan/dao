// Everything the app shell shows, in one place. Facts only: anything not yet
// supplied is marked `pending` and rendered as a quiet placeholder.

export const BASE_PATH = "/prototypes/app";
export const SITE_URL = "https://www.daoxuan.dev";

export const profile = {
	name: "Dawid Daoxuan",
	role: "Forward Deployed Engineer",
	employer: "Vercel",
	city: "London",
	line: "Forward Deployed Engineer at Vercel, based in London. I've spent 5+ years building e-commerce storefronts with Next.js.",
	github: "ddaoxuan",
} as const;

export type SectionId =
	| "overview"
	| "work"
	| "open-source"
	| "projects"
	| "writing"
	| "setup"
	| "about";

export const sections: { id: SectionId; label: string; count?: number }[] = [
	{ id: "overview", label: "Overview" },
	{ id: "work", label: "Work" },
	{ id: "open-source", label: "Open source" },
	{ id: "projects", label: "Projects", count: 2 },
	{ id: "writing", label: "Writing", count: 3 },
	{ id: "setup", label: "Setup" },
	{ id: "about", label: "About" },
];

export type LinkKind = "github" | "linkedin" | "x" | "email";

export const links: { kind: LinkKind; label: string; href: string | null; handle: string }[] = [
	{ kind: "github", label: "GitHub", href: "https://go.daoxuan.dev/github", handle: "github.com/ddaoxuan" },
	{ kind: "linkedin", label: "LinkedIn", href: "https://go.daoxuan.dev/linkedin", handle: "go.daoxuan.dev/linkedin" },
	{ kind: "x", label: "X", href: "https://go.daoxuan.dev/x", handle: "go.daoxuan.dev/x" },
	// Email address to come from the owner.
	{ kind: "email", label: "Email", href: null, handle: "Address to come" },
];

export const work: { role: string; company: string; years: string }[] = [
	{ role: "Role to come", company: "Company to come", years: "Years" },
	{ role: "Role to come", company: "Company to come", years: "Years" },
];

export const openSource = {
	repo: "Blazity/enterprise-commerce",
	summary: "A Next.js storefront with Shopify and Algolia.",
	repoUrl: "https://github.com/Blazity/enterprise-commerce",
	demoUrl: "https://next-enterprise-commerce.vercel.app",
	demoHost: "next-enterprise-commerce.vercel.app",
	stars: 708,
	commits: 103,
	rank: "2nd",
	stack: ["Next.js", "Shopify", "Algolia"],
} as const;

export const projects = [
	{
		slug: "land-visualizer",
		name: "land-visualizer",
		summary: "Plan a garden over a bird's-eye view of your land.",
		url: "https://land-visualizer.vercel.app",
		host: "land-visualizer.vercel.app",
		repo: "https://github.com/ddaoxuan/land-visualizer",
	},
	{
		slug: "places-visited",
		name: "places-visited",
		summary: "A globe of the places we've been, pinned by country.",
		url: "https://places-visited-olive.vercel.app",
		host: "places-visited-olive.vercel.app",
		repo: "https://github.com/ddaoxuan/places-visited",
	},
] as const;

// Sample entries: titles and dates are placeholders until real posts exist.
export const posts = [
	{
		title: "Fixing Core Web Vitals on product pages",
		summary: "Where LCP and CLS go wrong on a typical PDP, and the fixes that held.",
		date: "2026-03-12",
	},
	{
		title: "Caching a large catalogue with ISR",
		summary: "Revalidating tens of thousands of product pages without rebuilding them.",
		date: "2026-01-28",
	},
	{
		title: "Moving a storefront to Vercel",
		summary: "The order we moved things in, and what we would change next time.",
		date: "2025-11-04",
	},
] as const;

export type Command = {
	id: string;
	label: string;
	group: "Go to" | "Open";
	hint?: string;
	href: string;
	external?: boolean;
};

export const commands: Command[] = [
	...sections.map((s) => ({
		id: `go-${s.id}`,
		label: s.label,
		group: "Go to" as const,
		href: `#${s.id}`,
	})),
	...links
		.filter((l) => l.href)
		.map((l) => ({
			id: `open-${l.kind}`,
			label: l.label,
			group: "Open" as const,
			hint: l.handle,
			href: l.href as string,
			external: true,
		})),
	{ id: "open-ec-repo", label: "enterprise-commerce repository", group: "Open", hint: "GitHub", href: openSource.repoUrl, external: true },
	{ id: "open-ec-demo", label: "enterprise-commerce demo", group: "Open", hint: openSource.demoHost, href: openSource.demoUrl, external: true },
	...projects.map((p) => ({
		id: `open-${p.slug}`,
		label: p.name,
		group: "Open" as const,
		hint: p.host,
		href: p.url,
		external: true,
	})),
];

/** Case-insensitive match on label and hint; every query word must appear. */
export function filterCommands(list: Command[], query: string): Command[] {
	const words = query.toLowerCase().split(/\s+/).filter(Boolean);
	if (!words.length) return list;
	return list.filter((c) => {
		const hay = `${c.label} ${c.hint ?? ""} ${c.group}`.toLowerCase();
		return words.every((w) => hay.includes(w));
	});
}
