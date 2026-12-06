export type Block =
	| { type: "p"; text: string }
	| { type: "h2"; text: string }
	| { type: "ul"; items: string[] }
	| { type: "code"; text: string };

export type Post = {
	slug: string;
	title: string;
	/** Answer-first summary: used as the meta description and the lede. */
	summary: string;
	/** ISO date. Sample dates until the owner publishes real posts. */
	date: string;
	tags: string[];
	body: Block[];
};

const WORDS_PER_MINUTE = 220;

function blockText(block: Block): string {
	return block.type === "ul" ? block.items.join(" ") : block.text;
}

export function readingTime(post: Pick<Post, "body">): number {
	const words = post.body
		.map(blockText)
		.join(" ")
		.split(/\s+/)
		.filter(Boolean).length;
	return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

export function formatDate(iso: string): string {
	return new Intl.DateTimeFormat("en-GB", {
		day: "numeric",
		month: "long",
		year: "numeric",
		timeZone: "UTC",
	}).format(new Date(iso));
}

// Sample posts on topics from the owner's field. They are flagged as samples
// in the UI until replaced with real writing.
const allPosts: Post[] = [
	{
		slug: "core-web-vitals-commerce-pdp",
		title: "Core Web Vitals on commerce product pages",
		summary:
			"Product pages usually fail Core Web Vitals on Largest Contentful Paint and Interaction to Next Paint, and the fixes are mostly about the hero image, hydration cost and third-party scripts.",
		date: "2026-11-18",
		tags: ["Core Web Vitals", "Next.js", "Commerce"],
		body: [
			{
				type: "p",
				text: "The product detail page is where a shopper decides to buy, and it is usually the slowest page on a storefront. It carries the largest images, the most personalisation and the most third-party scripts.",
			},
			{ type: "h2", text: "Largest Contentful Paint is almost always the hero image" },
			{
				type: "p",
				text: "On a product page the LCP element is the main product image. Render it on the server, give it explicit dimensions, mark it as a priority image and serve it in a modern format at the size the layout actually needs.",
			},
			{
				type: "code",
				text: '<Image src={product.image} alt={product.name} width={800} height={800} priority sizes="(min-width: 768px) 50vw, 100vw" />',
			},
			{ type: "h2", text: "Interaction to Next Paint is a hydration and script problem" },
			{
				type: "p",
				text: "Variant pickers and add-to-cart buttons feel slow when the main thread is busy hydrating the whole page or running tag managers. Keep most of the page as Server Components, hydrate only the interactive islands and load marketing scripts after the page is interactive.",
			},
			{ type: "h2", text: "Cumulative Layout Shift comes from late content" },
			{
				type: "ul",
				items: [
					"Reserve space for price, stock and review widgets before they load",
					"Avoid injecting banners above the fold after first paint",
					"Use font loading that does not swap metrics, such as next/font",
				],
			},
			{
				type: "p",
				text: "Measure with field data from real shoppers first, then reproduce in the lab. Lab scores alone hide the slow devices most of your customers use.",
			},
		],
	},
	{
		slug: "isr-and-ppr-for-large-catalogs",
		title: "ISR and Partial Prerendering for large catalogs",
		summary:
			"For catalogs with many products, pre-render the pages that sell, generate the rest on demand with ISR, and use Partial Prerendering to keep a static shell while streaming price and stock.",
		date: "2026-10-27",
		tags: ["ISR", "PPR", "Caching"],
		body: [
			{
				type: "p",
				text: "Building every product page at deploy time stops scaling once a catalog reaches tens of thousands of products. Builds get slow, and most of those pages are rarely visited.",
			},
			{ type: "h2", text: "Pre-render what sells, generate the rest on demand" },
			{
				type: "p",
				text: "Return your best-selling products from generateStaticParams and let the long tail render on first request. With Incremental Static Regeneration those pages are then cached and served statically.",
			},
			{
				type: "code",
				text: "export async function generateStaticParams() {\n  const top = await getTopProducts({ limit: 500 });\n  return top.map((p) => ({ slug: p.slug }));\n}",
			},
			{ type: "h2", text: "Revalidate on change, not on a timer" },
			{
				type: "p",
				text: "Time-based revalidation either serves stale prices or rebuilds pages that did not change. Tag your data fetches and revalidate the tag from a webhook when the commerce platform updates a product.",
			},
			{ type: "h2", text: "Partial Prerendering for dynamic bits" },
			{
				type: "p",
				text: "Price, stock and personalised recommendations change per request. Partial Prerendering serves the static product shell instantly and streams those parts in through Suspense boundaries, so one dynamic widget no longer makes the whole page dynamic.",
			},
			{
				type: "ul",
				items: [
					"Static: layout, product copy, images, reviews summary",
					"Streamed: price, stock, delivery estimate, recommendations",
				],
			},
		],
	},
	{
		slug: "moving-a-storefront-to-vercel",
		title: "Moving a storefront to Vercel",
		summary:
			"A storefront migration to Vercel is safest done route by route behind the existing domain, with caching, redirects and analytics verified before traffic moves.",
		date: "2026-09-30",
		tags: ["Vercel", "Migration", "Commerce"],
		body: [
			{
				type: "p",
				text: "Most storefront migrations fail on the details nobody listed: redirects from old URLs, cache headers, third-party scripts and analytics that silently stop reporting.",
			},
			{ type: "h2", text: "Move route by route" },
			{
				type: "p",
				text: "Put the new app behind the existing domain and move one route group at a time, starting with low-risk pages such as content and listing pages. Rewrites let old and new stacks serve one domain during the move.",
			},
			{ type: "h2", text: "Checklist before each cutover" },
			{
				type: "ul",
				items: [
					"Redirects for every legacy URL pattern, tested from a crawl",
					"Cache behaviour verified for static, ISR and dynamic routes",
					"Analytics and consent tooling reporting from the new pages",
					"Core Web Vitals compared against the old stack on real traffic",
				],
			},
			{ type: "h2", text: "Keep a way back" },
			{
				type: "p",
				text: "Every cutover should be reversible in minutes. Instant rollback on Vercel covers the new app; keep the routing change that sends traffic to it just as easy to undo.",
			},
		],
	},
];

export const posts: Post[] = [...allPosts].sort((a, b) =>
	b.date.localeCompare(a.date),
);

export function getPost(slug: string): Post | undefined {
	return posts.find((post) => post.slug === slug);
}
