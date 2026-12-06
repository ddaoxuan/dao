// Placeholder case studies for the zine prototype. The projects are
// illustrative, and their links point at the GitHub profile for now.

export type Project = {
	name: string;
	kind: "Side project" | "Open source";
	problem: string;
	built: string;
	stack: string[];
	links: { label: string; href: string }[];
};

const GITHUB = "https://go.daoxuan.dev/github?utm_source=website";

export const projects: Project[] = [
	{
		name: "Storefront Speedrun",
		kind: "Side project",
		problem:
			"Headless storefronts keep shipping product pages with a 4-second LCP, and nobody has a reference to point at.",
		built:
			"A reference Next.js storefront with Partial Prerendering, streamed prices and tag-based revalidation, plus a write-up of every trade-off.",
		stack: ["Next.js", "React Server Components", "Tailwind", "Vercel"],
		links: [{ label: "Code", href: GITHUB }],
	},
	{
		name: "cart-sync",
		kind: "Open source",
		problem:
			"Shoppers open five tabs, add items in two of them, and check out with a cart that only knows about one.",
		built:
			"A 2kB library that keeps cart state in sync across tabs with BroadcastChannel and falls back to storage events.",
		stack: ["TypeScript", "BroadcastChannel", "Vitest"],
		links: [{ label: "Code", href: GITHUB }],
	},
	{
		name: "Flag Day",
		kind: "Side project",
		problem:
			"Teams want to A/B test product page layouts without making the whole page dynamic.",
		built:
			"A demo that precomputes flag combinations at build time, so each variant stays static and still gets measured.",
		stack: ["Next.js", "Flags SDK", "Vercel"],
		links: [{ label: "Code", href: GITHUB }],
	},
	{
		name: "LCP Detective",
		kind: "Open source",
		problem:
			"Performance regressions land in a Friday deploy and get noticed on Monday in the analytics dashboard.",
		built:
			"A GitHub Action that crawls a sitemap sample on every preview deploy and comments on the PR when LCP or CLS gets worse.",
		stack: ["Node.js", "Playwright", "GitHub Actions"],
		links: [{ label: "Code", href: GITHUB }],
	},
];
