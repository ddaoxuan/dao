// Sample content for the Swiss editorial prototype.
// Posts, the /now entries and the earlier work entries are placeholders.

export const BASE = "/prototypes/editorial";

export type Social = { label: string; handle: string; href: string };

export const profile = {
	name: "Dawid Dao Xuan",
	role: "Forward Deployed Engineer at Vercel",
	bio: "Forward Deployed Engineer at Vercel. 5+ years building high-performance e-commerce storefronts with Next.js.",
	socials: [
		{
			label: "X",
			handle: "Follow on X",
			href: "https://go.daoxuan.dev/x?utm_source=website",
		},
		{
			label: "LinkedIn",
			handle: "Connect on LinkedIn",
			href: "https://go.daoxuan.dev/linkedin?utm_source=website",
		},
		{
			label: "GitHub",
			handle: "Code on GitHub",
			href: "https://go.daoxuan.dev/github?utm_source=website",
		},
	] satisfies Social[],
};

export type Block =
	| { type: "paragraph"; text: string }
	| { type: "heading"; text: string }
	| { type: "code"; language: string; code: string };

export type Post = {
	slug: string;
	title: string;
	date: string; // ISO yyyy-mm-dd
	excerpt: string;
	readingTime: string;
	blocks: Block[];
};

export const posts: Post[] = [
	{
		slug: "partial-prerendering-for-product-pages",
		title: "Partial prerendering for product pages",
		date: "2026-11-18",
		excerpt:
			"A static shell for the product, a dynamic hole for price and stock. How we split a PDP without losing the cache.",
		readingTime: "6 min",
		blocks: [
			{
				type: "paragraph",
				text: "Product detail pages are mostly static. Title, images, description and reviews change a few times a day. Price, stock and the delivery estimate change per request. For years the answer was to render the whole page dynamically and cache what we could at the data layer.",
			},
			{
				type: "paragraph",
				text: "Partial prerendering lets the static parts ship as a prerendered shell while the dynamic parts stream in behind a Suspense boundary. The shell comes from the edge cache, and the first byte no longer waits on the pricing service.",
			},
			{ type: "heading", text: "Draw the boundary around the volatile data" },
			{
				type: "paragraph",
				text: "The rule we used: anything that reads cookies, headers or a per-request API goes inside a Suspense boundary. Everything else stays outside.",
			},
			{
				type: "code",
				language: "tsx",
				code: `export default async function ProductPage({ params }: Props) {
  const { handle } = await params;
  const product = await getProduct(handle); // cached

  return (
    <article>
      <ProductGallery images={product.images} />
      <h1>{product.title}</h1>
      <Suspense fallback={<PriceSkeleton />}>
        <LivePrice sku={product.sku} /> {/* reads cookies, per request */}
      </Suspense>
    </article>
  );
}`,
			},
			{
				type: "paragraph",
				text: "The skeleton matters more than it looks. Give it the exact height of the real price block, or the layout shifts when the stream lands.",
			},
		],
	},
	{
		slug: "what-a-forward-deployed-engineer-does",
		title: "What a forward deployed engineer does",
		date: "2026-10-02",
		excerpt:
			"Half consultant, half engineer on the customer's team. Notes from the first months in the role.",
		readingTime: "4 min",
		blocks: [
			{
				type: "paragraph",
				text: "A forward deployed engineer works inside a customer's codebase for a set period. The goal is a shipped result, a migration, a faster checkout, a working preview workflow, and a team that can keep it running after we leave.",
			},
			{
				type: "paragraph",
				text: "Most of the work is reading. The first week on an engagement goes into the build output, the route list and the slowest pages in production. The code changes come after.",
			},
			{
				type: "code",
				language: "sh",
				code: `# first look at any Next.js app
pnpm build 2>&1 | tee build.log
grep -E "ƒ|○|◐" build.log | sort | uniq -c`,
			},
			{
				type: "paragraph",
				text: "That one listing tells you which routes are static, which are dynamic and which are partially prerendered. It is the fastest map of an unfamiliar app.",
			},
		],
	},
	{
		slug: "cache-tags-for-a-commerce-catalogue",
		title: "Cache tags for a commerce catalogue",
		date: "2026-08-21",
		excerpt:
			"Revalidating one product without purging the whole store: tagging fetches by product, collection and locale.",
		readingTime: "5 min",
		blocks: [
			{
				type: "paragraph",
				text: "A catalogue with forty thousand products cannot be rebuilt every time a price changes. Time-based revalidation helps, but it serves stale data for the whole window and refetches products that did not change.",
			},
			{ type: "heading", text: "Tag by the thing that changes" },
			{
				type: "paragraph",
				text: "We tag every fetch with the product handle and its collections. The commerce platform sends a webhook on update, and the handler revalidates only those tags.",
			},
			{
				type: "code",
				language: "ts",
				code: `export async function POST(req: Request) {
  const { handle, collections } = await verifyWebhook(req);
  revalidateTag(\`product:\${handle}\`);
  for (const c of collections) revalidateTag(\`collection:\${c}\`);
  return Response.json({ revalidated: true });
}`,
			},
			{
				type: "paragraph",
				text: "The webhook handler must verify the signature before it touches the cache. An open revalidation endpoint is an easy way to let anyone drain your cache.",
			},
		],
	},
	{
		slug: "measuring-checkout-with-real-user-data",
		title: "Measuring checkout with real user data",
		date: "2026-06-10",
		excerpt:
			"Lab scores looked fine. Real users on mid-range Android phones disagreed. What changed after we read the field data.",
		readingTime: "7 min",
		blocks: [
			{
				type: "paragraph",
				text: "Lighthouse runs on a fast machine with a clean cache. Shoppers run on a three-year-old phone on a train. The two numbers can differ by a factor of three, and only one of them pays the bills.",
			},
			{
				type: "paragraph",
				text: "We sorted field data by device class and found that interaction latency on the payment step was the worst metric on the site. The cause was a third-party script that hydrated on every keystroke.",
			},
			{
				type: "code",
				language: "tsx",
				code: `<Script
  src="https://payments.example.com/sdk.js"
  strategy="lazyOnload"
  onReady={() => mountPaymentForm()}
/>`,
			},
			{
				type: "paragraph",
				text: "Loading the script on idle and mounting the form only when the shopper reached the payment step cut the slowest interactions by more than half.",
			},
		],
	},
];

export function getPost(slug: string) {
	return posts.find((p) => p.slug === slug);
}

export const now = {
	month: "December 2026",
	updated: "2026-12-06",
	summary:
		"Working with commerce teams on Next.js migrations, and writing more of it down here.",
	items: [
		{
			label: "Work",
			text: "On a customer engagement moving a large storefront to the App Router, one route group at a time.",
		},
		{
			label: "Writing",
			text: "Drafting a longer piece on cache tags and webhooks for catalogue updates.",
		},
		{
			label: "Learning",
			text: "Reading about typography and grids. This page is the practice.",
		},
		{
			label: "Away from keys",
			text: "Running in the cold and cooking through a Vietnamese cookbook.",
		},
	],
};

export type Role = {
	period: string;
	title: string;
	company: string;
	note: string;
	current?: boolean;
	placeholder?: boolean;
};

export const work: Role[] = [
	{
		period: "20XX – Now",
		title: "Forward Deployed Engineer",
		company: "Vercel",
		note: "Embedded with customer teams to ship Next.js and platform work.",
		current: true,
		placeholder: true,
	},
	{
		period: "20XX – 20XX",
		title: "Senior Frontend Developer",
		company: "Virgin Experience Days",
		note: "High-traffic e-commerce storefront built with Next.js.",
		placeholder: true,
	},
	{
		period: "20XX – 20XX",
		title: "Frontend Developer",
		company: "Earlier role",
		note: "Placeholder entry. Company and dates to be filled in.",
		placeholder: true,
	},
];

export function formatDate(iso: string) {
	return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
		day: "2-digit",
		month: "short",
		year: "numeric",
		timeZone: "UTC",
	});
}

export function pad(n: number) {
	return String(n).padStart(2, "0");
}
