// Placeholder posts for the zine prototype. Titles and copy are drafts, not
// published writing.

export type PostBlock =
	| { type: "p"; text: string }
	| { type: "h2"; text: string }
	| { type: "code"; lang: string; code: string };

export type Post = {
	slug: string;
	title: string;
	date: string;
	tag: string;
	excerpt: string;
	body: PostBlock[];
};

export const posts: Post[] = [
	{
		slug: "partial-prerendering-product-pages",
		title: "Partial Prerendering for product pages, minus the hand-waving",
		date: "2026-11-18",
		tag: "Next.js",
		excerpt:
			"A product page is 90% static and 10% wildly dynamic. Here is how I split it so the shell ships from the edge cache and the price streams in after.",
		body: [
			{
				type: "p",
				text: "Every storefront I have worked on has the same shape: a product page where the title, images and description change once a week, and the price, stock and delivery estimate change every few seconds. For years we rendered the whole thing dynamically because of that 10%.",
			},
			{
				type: "p",
				text: "Partial Prerendering lets the static shell go out straight from the cache while the dynamic holes stream in. The trick is drawing the Suspense boundaries where the data actually changes, not where the components happen to sit.",
			},
			{ type: "h2", text: "Draw the boundary around the volatile bit" },
			{
				type: "code",
				lang: "tsx",
				code: `export default async function ProductPage({ params }) {
  const { handle } = await params;
  const product = await getProduct(handle); // cached for a week

  return (
    <>
      <Gallery images={product.images} />
      <h1>{product.title}</h1>
      <Suspense fallback={<PriceSkeleton />}>
        <LivePrice sku={product.sku} />
      </Suspense>
    </>
  );
}`,
			},
			{
				type: "p",
				text: "The skeleton matters more than you think. Give it the exact height of the real price block or you trade a slow LCP for a layout shift, and the Core Web Vitals report will not thank you.",
			},
		],
	},
	{
		slug: "what-a-forward-deployed-engineer-does",
		title: "What a Forward Deployed Engineer actually does all week",
		date: "2026-10-30",
		tag: "Career",
		excerpt:
			"Half engineer, half translator. A week of migrations, war rooms and pull requests into codebases that are not mine.",
		body: [
			{
				type: "p",
				text: "The short version: I sit with a customer's team, inside their codebase, and help them ship the thing they bought the platform for. The long version involves a lot of reading other people's next.config files.",
			},
			{
				type: "p",
				text: "Monday is usually discovery. I clone the repo, run the build and look for the five things that are slowing everybody down. It is almost never the framework. It is a 4MB JSON import or a middleware that calls three APIs on every request.",
			},
			{
				type: "code",
				lang: "bash",
				code: `# my first ten minutes in any new repo
pnpm install --frozen-lockfile
ANALYZE=true pnpm build
rg -n "fetch\\(" app/ --glob '!*.test.*' | wc -l`,
			},
			{
				type: "p",
				text: "The rest of the week is pairing. The best outcome is not that I fix it, it is that their team knows how to fix the next one without me.",
			},
		],
	},
	{
		slug: "cache-tags-for-a-big-catalogue",
		title: "Cache tags for a 40k-SKU catalogue",
		date: "2026-09-12",
		tag: "Caching",
		excerpt:
			"Revalidating everything when one price changes is how you melt an origin. Tag by product, tag by collection, purge by the smallest thing that changed.",
		body: [
			{
				type: "p",
				text: "When a merchandiser edits one product, the naive webhook calls revalidatePath('/') and the next few thousand visitors all hit the commerce API at once. On a 40k-SKU catalogue that is a bad afternoon.",
			},
			{
				type: "p",
				text: "Tags let you be precise. Each fetch says which product and which collections it depends on, and the webhook purges only those.",
			},
			{
				type: "code",
				lang: "ts",
				code: `export async function getProduct(handle: string) {
  return commerce.fetch(\`/products/\${handle}\`, {
    next: { tags: [\`product:\${handle}\`, "products"] },
  });
}

// webhook from the commerce platform
export async function POST(req: Request) {
  const { handle } = await req.json();
  revalidateTag(\`product:\${handle}\`);
  return Response.json({ ok: true });
}`,
			},
			{
				type: "p",
				text: "Keep a broad tag like products around for the rare full rebuild, but treat calling it as an incident, not a habit.",
			},
		],
	},
	{
		slug: "killing-layout-shift-on-listing-pages",
		title: "Killing layout shift on product listing pages",
		date: "2026-08-04",
		tag: "Performance",
		excerpt:
			"Filters that pop in, badges that load late, images without sizes. Three fixes that took a listing page from 0.31 CLS to 0.02.",
		body: [
			{
				type: "p",
				text: "Product listing pages are where layout shift goes to breed. Every card has an image, a price, maybe a sale badge, and each of those can arrive at a different time.",
			},
			{
				type: "p",
				text: "The biggest win was boring: give every image an aspect ratio and a sizes attribute so the browser reserves the box before a single byte arrives.",
			},
			{
				type: "code",
				lang: "tsx",
				code: `<Image
  src={product.image}
  alt={product.title}
  width={600}
  height={750}
  sizes="(min-width: 1024px) 25vw, 50vw"
  className="aspect-[4/5] w-full object-cover"
/>`,
			},
			{
				type: "p",
				text: "The second was rendering the filter bar on the server with its final height, and the third was reserving a slot for the sale badge even when there is no sale. Empty space is cheaper than a jump.",
			},
		],
	},
];

export function getPost(slug: string): Post | undefined {
	return posts.find((post) => post.slug === slug);
}

export function formatPostDate(isoDate: string): string {
	return new Intl.DateTimeFormat("en-GB", {
		day: "numeric",
		month: "short",
		year: "numeric",
		timeZone: "Europe/London",
	}).format(new Date(`${isoDate}T12:00:00Z`));
}
