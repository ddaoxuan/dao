// Placeholder posts for the prototype. The copy is sample text, not published writing.

export type PostBlock =
	| { type: "p"; text: string }
	| { type: "h2"; text: string }
	| { type: "code"; lang: string; filename?: string; code: string };

export type Post = {
	slug: string;
	title: string;
	date: string;
	summary: string;
	tags: string[];
	body: PostBlock[];
};

const allPosts: Post[] = [
	{
		slug: "cache-tags-for-commerce",
		title: "Cache tags for a 40k-product catalogue",
		date: "2026-11-21",
		summary:
			"How we stopped revalidating the whole storefront every time one price changed.",
		tags: ["next.js", "caching", "commerce"],
		body: [
			{
				type: "p",
				text: "Placeholder post. A retailer came to us with a storefront that rebuilt every product page whenever the pricing service sent a webhook. That was a few hundred webhooks an hour, and each one threw away the whole cache.",
			},
			{
				type: "p",
				text: "The fix was not clever. Every fetch got a tag for the thing it depended on, and the webhook handler revalidated only the tags for the products that changed.",
			},
			{
				type: "code",
				lang: "ts",
				filename: "lib/catalogue.ts",
				code: `export async function getProduct(sku: string) {
  const res = await fetch(\`\${API}/products/\${sku}\`, {
    next: { tags: [\`product:\${sku}\`] },
  });
  return res.json() as Promise<Product>;
}`,
			},
			{ type: "h2", text: "The webhook side" },
			{
				type: "p",
				text: "The handler checks the signature, reads the changed SKUs and revalidates one tag per SKU. Category pages carry a second tag, so a price change on a hero product refreshes the grid it sits in too.",
			},
			{
				type: "code",
				lang: "ts",
				filename: "app/api/pricing/route.ts",
				code: `import { revalidateTag } from "next/cache";

export async function POST(req: Request) {
  const { skus } = await verify(req);
  for (const sku of skus) revalidateTag(\`product:\${sku}\`);
  return Response.json({ revalidated: skus.length });
}`,
			},
			{
				type: "p",
				text: "Cache hit ratio went from the low 40s to the high 90s within a day. Most of the work was agreeing on tag names with three teams.",
			},
		],
	},
	{
		slug: "measuring-inp-on-plp",
		title: "Measuring INP on a product listing page",
		date: "2026-10-30",
		summary:
			"Filters felt slow. The lab said they were fine. Field data said otherwise.",
		tags: ["performance", "core web vitals"],
		body: [
			{
				type: "p",
				text: "Placeholder post. Lighthouse gave the listing page a green score, and customers still complained that tapping a filter felt sticky. Interaction to Next Paint from real users told the real story: p75 sat at 380ms on mid-range Android.",
			},
			{
				type: "p",
				text: "The culprit was a filter handler that re-rendered all 48 product cards synchronously. Wrapping the expensive update in a transition let the checkbox paint first.",
			},
			{
				type: "code",
				lang: "tsx",
				filename: "components/filters.tsx",
				code: `const [isPending, startTransition] = useTransition();

function onToggle(facet: string) {
  setChecked((c) => toggle(c, facet));
  startTransition(() => setQuery((q) => withFacet(q, facet)));
}`,
			},
			{
				type: "p",
				text: "p75 INP dropped to 140ms. The lesson I keep relearning: lab scores tell you a page can be fast, field data tells you whether it is.",
			},
		],
	},
	{
		slug: "first-ninety-days-as-an-fde",
		title: "My first 90 days as a forward deployed engineer",
		date: "2026-09-12",
		summary:
			"Less writing code, more reading other people's. Notes from the switch.",
		tags: ["career", "fde"],
		body: [
			{
				type: "p",
				text: "Placeholder post. After five years on one storefront I moved to a role where I see a new codebase most weeks. The first surprise was how much of the job is reading.",
			},
			{
				type: "p",
				text: "I built a small habit for the first hour in any repo: find the build command, the routes, and the slowest page. A short script does most of it.",
			},
			{
				type: "code",
				lang: "bash",
				filename: "first-hour.sh",
				code: `jq '.scripts' package.json
find app -name 'page.tsx' | sed 's#/page.tsx##' | sort
npx next build 2>&1 | tail -n 40`,
			},
			{
				type: "p",
				text: "The second surprise was that the hardest problems are rarely technical. They are about who owns the CDN config.",
			},
		],
	},
	{
		slug: "middleware-geo-without-the-flicker",
		title: "Geo-based currency without the flicker",
		date: "2026-08-04",
		summary:
			"Pick the currency before the page renders, not after it hydrates.",
		tags: ["next.js", "middleware", "i18n"],
		body: [
			{
				type: "p",
				text: "Placeholder post. A store showed prices in pounds for a split second, then flipped to euros once a client-side geo lookup came back. Shoppers noticed.",
			},
			{
				type: "p",
				text: "Moving the decision into middleware meant the first byte already carried the right currency, and the page could stay static per currency.",
			},
			{
				type: "code",
				lang: "ts",
				filename: "middleware.ts",
				code: `export function middleware(req: NextRequest) {
  const country = req.headers.get("x-vercel-ip-country") ?? "GB";
  const currency = CURRENCY_BY_COUNTRY[country] ?? "GBP";
  const url = req.nextUrl.clone();
  url.pathname = \`/\${currency.toLowerCase()}\${url.pathname}\`;
  return NextResponse.rewrite(url);
}`,
			},
			{
				type: "p",
				text: "Three currencies, three static variants per page, no flicker and no extra client JavaScript.",
			},
		],
	},
];

export const posts = [...allPosts].sort((a, b) => b.date.localeCompare(a.date));

export function getPost(slug: string) {
	return posts.find((p) => p.slug === slug);
}

export function readingMinutes(post: Post) {
	const words = post.body
		.map((b) => (b.type === "code" ? b.code : b.text))
		.join(" ")
		.split(/\s+/)
		.filter(Boolean).length;
	return Math.max(1, Math.round(words / 200));
}
