import type { Entry } from "./types";

// Sample entries for the prototype. The words are placeholders in Dawid's voice, not published writing.

const essays: Entry[] = [
	{
		kind: "essay",
		slug: "isr-on-a-storefront",
		title: "What ISR taught me about product pages",
		summary: "Five years of storefronts, and the slow realisation that most of a product page is a cache problem.",
		stage: "evergreen",
		planted: "2026-03-14",
		tended: "2026-11-22",
		body: [
			{
				type: "paragraph",
				text: "For most of my storefront years I treated a product page as one thing: a request came in, we fetched the product, the price, the stock and the reviews, and we rendered. It worked, and it was slow in exactly the places shoppers notice. The fix turned out to be less about speed and more about honesty: which parts of this page change, and how often?",
			},
			{
				type: "margin",
				text: "Written after a Black Friday where the origin did fine and the CDN did *everything*.",
			},
			{
				type: "paragraph",
				text: "Incremental Static Regeneration answers that question one route at a time. The title, the description, the images and the size guide change a few times a year. Serving them from a cache that refreshes in the background is [[stale-while-revalidate]] by another name, and it is the right default for most of the page.[^1]",
			},
			{ type: "heading", text: "Time is a blunt tool" },
			{
				type: "paragraph",
				text: "The first version most teams ship revalidates on a timer. Pick a number, say five minutes, and accept that a price change takes up to five minutes to land. That is fine until merchandising runs a flash sale and the number becomes a support ticket.",
			},
			{
				type: "code",
				language: "tsx",
				code: `// app/products/[handle]/page.tsx
export const revalidate = 300; // seconds

export default async function ProductPage({ params }: Props) {
  const { handle } = await params;
  const product = await getProduct(handle);
  return <Product product={product} />;
}`,
			},
			{
				type: "paragraph",
				text: "Events are sharper. When the commerce backend tells you a product changed, you invalidate exactly that product and the listings it appears on. I keep a separate note on [[cache-tags|naming cache tags]], because the naming is where this goes wrong.[^2]",
			},
			{
				type: "code",
				language: "ts",
				code: `// app/api/webhooks/product/route.ts
import { revalidateTag } from "next/cache";

export async function POST(request: Request) {
  const { id } = await request.json();
  revalidateTag(\`product:\${id}\`);
  return Response.json({ revalidated: id });
}`,
			},
			{
				type: "paragraph",
				text: "What ISR can't do is the cart, the stock badge for *this* shopper, or anything personal. Those parts stay dynamic, and the trick is keeping them small. That is the thread I pick up again in [[partial-prerendering-for-commerce]], and the rule I wrote down as [[cart-is-always-dynamic]].",
			},
		],
		footnotes: [
			"The background refresh means one shopper may see the old version once. On a product description nobody has ever complained.",
			"A webhook can arrive before the backend's own read replicas catch up. Revalidating twice, a few seconds apart, saved me more than once.",
		],
	},
	{
		kind: "essay",
		slug: "what-a-forward-deployed-engineer-does",
		title: "What a forward deployed engineer actually does",
		summary: "Notes from my first months as an FDE at Vercel: less consulting than people expect, more shipping.",
		stage: "budding",
		planted: "2026-06-02",
		tended: "2026-11-30",
		body: [
			{
				type: "paragraph",
				text: "When I tell people I'm a forward deployed engineer, the follow-up is usually some version of \"so, a consultant?\" Not quite. I sit with a customer's team, inside their codebase, and the job is to get their thing into production on the platform, faster and better than they would have alone.",
			},
			{
				type: "paragraph",
				text: "Most weeks start with [[listening-before-building|listening]]. A team says the site is slow. Slow where? On the product page, on mobile, for shoppers in one region, after the third filter click? The answer decides whether the work is caching, rendering, or [[measuring-inp-in-the-field|interaction latency]].[^1]",
			},
			{
				type: "margin",
				text: "The best first week: one small change in production, on Friday, with their team pressing the button.",
			},
			{ type: "heading", text: "What the week looks like" },
			{
				type: "list",
				items: [
					"Reading their code before I suggest anything about it.",
					"Pairing on the one route that matters most, usually the product page.",
					"Writing down what I'd do next, so the work outlives my visit.",
				],
			},
			{
				type: "paragraph",
				text: "The code I write is rarely clever. It is often a small script that proves a point, like a bit of middleware that logs which routes miss the cache:",
			},
			{
				type: "code",
				language: "ts",
				code: `const misses = new Map<string, number>();

export function recordCacheStatus(path: string, status: string | null) {
  if (status === "HIT") return;
  misses.set(path, (misses.get(path) ?? 0) + 1);
}`,
			},
			{
				type: "paragraph",
				text: "Five years of storefronts is the reason I can do this job. I've broken the same things they're about to break.[^2] The rest I'm still working out, which is why this essay is still budding.",
			},
		],
		footnotes: [
			"Nine times out of ten the first answer is \"everywhere\", and the real answer is one route.",
			"See [[isr-on-a-storefront]] for the most expensive of those lessons.",
		],
	},
	{
		kind: "essay",
		slug: "partial-prerendering-for-commerce",
		title: "Partial prerendering on a product detail page",
		summary: "A static shell, a few dynamic holes, and why the holes should be as small as you can make them.",
		stage: "budding",
		planted: "2026-08-19",
		tended: "2026-11-12",
		body: [
			{
				type: "paragraph",
				text: "A product page is mostly static with a few personal parts. For years we had to choose a rendering mode for the whole route, so one personal part made the entire page dynamic. Partial prerendering lets the route keep a static shell and leave holes for the parts that can't be cached.",
			},
			{
				type: "paragraph",
				text: "The shell comes from the CDN straight away. The holes stream in behind a `Suspense` boundary. On the storefront I tried this on, the holes were the price for signed-in members, the stock badge and the mini cart. Everything else, including the images, was in the shell.[^1]",
			},
			{
				type: "code",
				language: "tsx",
				code: `export default async function Page({ params }: Props) {
  const product = await getCachedProduct((await params).handle);
  return (
    <>
      <Gallery images={product.images} />
      <Suspense fallback={<PriceSkeleton />}>
        <MemberPrice productId={product.id} />
      </Suspense>
    </>
  );
}`,
			},
			{
				type: "margin",
				text: "Skeleton heights must match the real thing, or the layout shifts and you've traded one metric for another.",
			},
			{
				type: "paragraph",
				text: "The discipline is keeping holes small. Every component inside a boundary that reads cookies is dynamic, so move the cookie read as deep as it can go. The [[cart-is-always-dynamic|cart]] earns a hole. The product description never does.",
			},
			{
				type: "quote",
				text: "Cache what you can, stream what you must.",
				cite: "a sticky note on my monitor",
			},
			{
				type: "paragraph",
				text: "Whether those holes run on the edge or close to the data is a separate question, and I've changed my mind on it. See [[edge-vs-node]].[^2]",
			},
		],
		footnotes: [
			"Images in the shell matter most for LCP. Shoppers judge the page by the hero image long before the price.",
			"Short version: close to the data, almost always.",
		],
	},
	{
		kind: "essay",
		slug: "measuring-inp-in-the-field",
		title: "Measuring INP where shoppers actually are",
		summary: "Lab tools miss the slow clicks. A few lines of field measurement find them.",
		stage: "seedling",
		planted: "2026-11-04",
		tended: "2026-11-28",
		body: [
			{
				type: "paragraph",
				text: "Interaction to Next Paint is the Core Web Vital I see teams misread most. The lab run on a fast laptop says 80ms. The field data from real phones says 400ms on the filter panel. Both are true, and only one of them is what shoppers feel.",
			},
			{
				type: "paragraph",
				text: "The cheapest useful step is to report INP with the element that caused it. Once you know it's the size filter on category pages, the fix is usually a [[long-tasks|long task]] in the click handler.[^1]",
			},
			{
				type: "code",
				language: "ts",
				code: `import { onINP } from "web-vitals/attribution";

onINP(({ value, attribution }) => {
  navigator.sendBeacon("/api/vitals", JSON.stringify({
    value,
    target: attribution.interactionTarget,
  }));
});`,
			},
			{
				type: "margin",
				text: "Seedling: I have the measuring part. The fixing part is a list of guesses so far.",
			},
			{
				type: "paragraph",
				text: "This one is early. I'm collecting cases from the storefronts I work with, and the note on [[long-tasks]] is where the patterns go first.",
			},
		],
		footnotes: ["On one storefront it was a filter that re-sorted 2,000 products on the main thread, on every click."],
	},
];

const notes: Entry[] = [
	{
		kind: "note",
		slug: "stale-while-revalidate",
		title: "Stale while revalidate",
		summary: "Serve the cached copy now, fetch a fresh one in the background.",
		stage: "evergreen",
		planted: "2025-11-02",
		tended: "2026-10-18",
		body: [
			{
				type: "paragraph",
				text: "Serve the cached copy immediately, then refresh it in the background so the next visitor gets the new one. The shopper never waits for the origin. The cost is that one request sees data that is a little old.",
			},
			{
				type: "paragraph",
				text: "It's the idea under ISR, and the reason [[isr-on-a-storefront|ISR fits most of a product page]]. It is the wrong idea for anything that must be exact right now, which is why [[cart-is-always-dynamic]].",
			},
			{
				type: "code",
				language: "http",
				code: "Cache-Control: s-maxage=300, stale-while-revalidate=86400",
			},
		],
		footnotes: [],
	},
	{
		kind: "note",
		slug: "cache-tags",
		title: "Name cache tags after the thing, not the page",
		summary: "Tag by product id, not by route, so one webhook can clear every page that shows it.",
		stage: "budding",
		planted: "2026-04-21",
		tended: "2026-11-22",
		body: [
			{
				type: "paragraph",
				text: "Tag cached data by what it is (`product:123`, `collection:sale`) rather than where it shows up. A product appears on its own page, in listings, in search and in recommendations. One webhook should clear all of them.",
			},
			{
				type: "margin",
				text: "If the tag has a URL in it, it's probably named after the page.",
			},
			{
				type: "paragraph",
				text: "This came out of [[isr-on-a-storefront]], where tagging by route meant a price change cleared one page and missed four.",
			},
		],
		footnotes: [],
	},
	{
		kind: "note",
		slug: "edge-vs-node",
		title: "Edge or Node: run it next to the data",
		summary: "Where a function runs matters less than how far it is from the database it calls.",
		stage: "budding",
		planted: "2026-05-09",
		tended: "2026-11-12",
		body: [
			{
				type: "paragraph",
				text: "I used to reach for edge functions because \"closer to the user\" sounds fast. A function close to the user that makes three round trips to a database on another continent is slow. These days I default to Node.js functions in the same region as the data.",
			},
			{
				type: "paragraph",
				text: "The exception is work that needs no data, like a redirect or a header. Even then, it's worth checking before assuming. This came up while writing about [[partial-prerendering-for-commerce|the dynamic holes in a PPR page]].",
			},
		],
		footnotes: [],
	},
	{
		kind: "note",
		slug: "cart-is-always-dynamic",
		title: "The cart is always dynamic",
		summary: "Anything a shopper owns can't come from a shared cache.",
		stage: "seedling",
		planted: "2026-09-30",
		tended: "2026-11-01",
		body: [
			{
				type: "paragraph",
				text: "Anything that belongs to one shopper (the cart, saved items, a member price) can't come from a shared cache. Make it a small dynamic island and keep the rest static. See [[partial-prerendering-for-commerce]] and the opposite case, [[stale-while-revalidate]].",
			},
		],
		footnotes: [],
	},
	{
		kind: "note",
		slug: "listening-before-building",
		title: "Listen for a week before building",
		summary: "The first fix a customer asks for is rarely the one that matters.",
		stage: "seedling",
		planted: "2026-07-15",
		tended: "2026-11-30",
		body: [
			{
				type: "paragraph",
				text: "The first problem a team names is the one they've already tried to solve. The one that matters usually comes up in the second or third conversation, often as an aside. Part of [[what-a-forward-deployed-engineer-does|the FDE job]] is waiting for it.",
			},
			{
				type: "margin",
				text: "Picked up from *The Mom Test*, on the bookshelf.",
			},
		],
		footnotes: [],
	},
	{
		kind: "note",
		slug: "long-tasks",
		title: "Long tasks hide in click handlers",
		summary: "Slow interactions are usually one handler doing too much on the main thread.",
		stage: "seedling",
		planted: "2026-11-06",
		tended: "2026-11-28",
		body: [
			{
				type: "paragraph",
				text: "When INP is bad, look at what runs on click. Sorting, filtering and analytics calls pile into one handler and block the next paint. Update the UI first, then defer the rest.",
			},
			{
				type: "code",
				language: "ts",
				code: `button.addEventListener("click", async () => {
  showSelected(filter);
  await new Promise((r) => setTimeout(r, 0)); // let the browser paint
  applyFilter(filter);
});`,
			},
			{
				type: "paragraph",
				text: "Collected while [[measuring-inp-in-the-field]].",
			},
		],
		footnotes: [],
	},
	{
		kind: "note",
		slug: "why-a-garden",
		title: "Why a garden and not only a blog",
		summary: "Essays are finished thoughts. Notes are allowed to be unfinished.",
		stage: "evergreen",
		planted: "2026-10-01",
		tended: "2026-12-01",
		body: [
			{
				type: "paragraph",
				text: "A blog post feels finished the day it's published, so I rarely published. Notes can be seedlings. They grow when I learn something, and the links between them show what I keep coming back to, like [[stale-while-revalidate|caching]] and [[listening-before-building|listening]].",
			},
			{
				type: "list",
				items: [
					"*Seedling*: a rough idea, written down so I don't lose it.",
					"*Budding*: tended a few times, with some shape.",
					"*Evergreen*: I'd stand behind it today.",
				],
			},
		],
		footnotes: [],
	},
];

export const entries: readonly Entry[] = [...essays, ...notes];
