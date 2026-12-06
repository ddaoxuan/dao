export type FaqItem = { question: string; answer: string };

/** Questions about him and his role, answered from facts. Published in llms.txt only. */
export const faq: FaqItem[] = [
	{
		question: "Who is Dawid Daoxuan?",
		answer:
			"Dawid Daoxuan is a London-based Forward Deployed Engineer at Vercel with 5+ years building high-performance e-commerce storefronts with Next.js.",
	},
	{
		question: "What does a Forward Deployed Engineer at Vercel do?",
		answer:
			"A Forward Deployed Engineer works hands-on with a customer's engineering team, inside their codebase, to help them build and ship on Next.js and Vercel.",
	},
	{
		question: "What does Dawid write about?",
		answer:
			"Next.js performance for commerce: Core Web Vitals on product pages, caching large catalogs with ISR and Partial Prerendering, and moving storefronts to Vercel.",
	},
];
