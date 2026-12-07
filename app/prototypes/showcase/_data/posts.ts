// Placeholder until the blog worker's posts land; replaced on merge.
export type Post = { slug: string; title: string; date: string; summary: string; sample: true };
export const POSTS: Post[] = [
	{ slug: "what-a-software-factory-is", title: "What a software factory is", date: "2026-11-20", summary: "Agents that take well-specified work to a reviewed pull request, and what has to be in place first.", sample: true },
	{ slug: "fixing-core-web-vitals-on-product-pages", title: "Fixing Core Web Vitals on product pages", date: "2026-03-12", summary: "Where the LCP on a product page goes, and the three changes that won it back.", sample: true },
	{ slug: "caching-a-large-catalogue-with-isr", title: "Caching a large catalogue with ISR", date: "2026-01-28", summary: "Revalidating tens of thousands of product pages without hammering the commerce API.", sample: true },
];
