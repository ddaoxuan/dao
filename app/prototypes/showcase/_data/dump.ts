// The dump: short notes, TILs, links and snippets. One entry is real (published on vercel.com);
// the rest are samples, and the page intro says so once. Plain TS, no MDX.
// Short entries (`permalink: false`) read in full inline in the feed; the longer ones get a page.

import type { Block, DumpEntry, DumpKind } from "./dump-types";

export const KIND_LABEL: Record<DumpKind, string> = {
	note: "Note",
	til: "TIL",
	link: "Link",
	snippet: "Snippet",
};

/** Newest first. */
export const DUMP: DumpEntry[] = [
	{
		slug: "til-revalidatetag-hits-every-fetch",
		date: "2026-12-05",
		kind: "til",
		title: "revalidateTag hits every fetch with that tag",
		tags: ["Next.js", "Caching"],
		permalink: false,
		body: [
			{
				type: "p",
				text: "TIL, or rather finally internalised: in the App Router, revalidateTag doesn't care which page or component a fetch lives in. Every cached fetch carrying that tag is marked stale, and the next request for any of them fetches fresh data.",
			},
			{
				type: "p",
				text: "So if the product page, the cart drawer and a category grid all tag their fetch with product:blue-shirt, one call from the commerce webhook refreshes all three. That's why I name tags after the data (the product), not after the route that happens to show it.",
			},
		],
	},
	{
		slug: "snippet-tagged-product-fetch",
		date: "2026-11-27",
		kind: "snippet",
		title: "A typed product fetch with a cache tag",
		tags: ["Next.js", "Caching", "TypeScript"],
		permalink: false,
		body: [
			{
				type: "p",
				text: "The read side of tag-based revalidation. Every product fetch goes through this, so the tag is spelled the same way everywhere.",
			},
			{
				type: "code",
				lang: "ts",
				filename: "lib/commerce/get-product.ts",
				code: `export type Product = { handle: string; title: string; price: number };

export async function getProduct(handle: string): Promise<Product | null> {
  const res = await fetch(\`\${process.env.COMMERCE_API_URL}/products/\${handle}\`, {
    cache: "force-cache",
    next: { tags: [\`product:\${handle}\`] },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(\`Product fetch failed: \${res.status}\`);
  return (await res.json()) as Product;
}`,
			},
		],
	},
	{
		slug: "what-a-software-factory-is",
		date: "2026-11-20",
		kind: "note",
		title: "What a software factory is",
		summary: "Coding agents that take well-specified work to a pull request, with CI and people deciding what merges.",
		tags: ["Agents", "Engineering practice"],
		permalink: true,
		body: [
			{
				type: "p",
				text: "A software factory is a set-up where coding agents pick up well-specified work, make the change in a sandbox and open a pull request. CI and a human review gate decide what merges. The agents do the typing; the team still decides what gets built and what ships.",
			},
			{
				type: "p",
				text: "It's less automatic than \"factory\" sounds: closer to a well-run queue, where the same checks apply to an agent as to a person.",
			},
			{ type: "h2", text: "How work moves through it", id: "how-work-moves" },
			{
				type: "ol",
				items: [
					"Someone writes a ticket or spec with a clear outcome and a way to check it.",
					"An agent picks it up and works in an isolated sandbox with the repo checked out.",
					"It runs the tests and linters itself, then opens a pull request saying what changed and why.",
					"CI runs the full suite. A person reviews the diff and merges it, asks for changes, or closes it.",
				],
			},
			{
				type: "p",
				text: "A task can live in a small file next to the code. The shape below is illustrative, not any specific product's format.",
			},
			{
				type: "code",
				lang: "ts",
				filename: "tasks/add-size-guide-link.ts",
				code: `import type { TaskSpec } from "./types";

export const task: TaskSpec = {
  id: "add-size-guide-link",
  goal: "Show a size guide link under the size picker on product pages.",
  scope: ["app/products/[handle]/", "components/size-picker.tsx"],
  acceptance: [
    "The link renders only when the product has a sizeGuideUrl.",
    "It opens the guide in a dialog, not a new tab.",
    "Unit tests cover both cases.",
  ],
  checks: ["pnpm typecheck", "pnpm lint", "pnpm test"],
  review: { required: 1, owners: ["storefront-owners"] },
  maxFilesChanged: 6,
};`,
			},
			{ type: "h2", text: "What needs to be in place first", id: "what-needs-to-be-in-place" },
			{
				type: "p",
				text: "An agent is only as reliable as the feedback it gets. Before handing work over, a team usually needs:",
			},
			{
				type: "ul",
				items: [
					"Tests that fail when behaviour breaks, so a green run means something.",
					"CI that finishes in minutes, because agents iterate on its results.",
					"Specs that state the outcome and how to check it, not only the idea.",
					"Small, clearly scoped tasks, so a diff can be reviewed in one sitting.",
				],
			},
			{
				type: "p",
				text: "Most of this is ordinary engineering hygiene, worth having anyway.",
			},
			{ type: "h2", text: "What stays human", id: "what-stays-human" },
			{
				type: "p",
				text: "Deciding what to build, writing or approving the spec, and reviewing the result. Also anything that needs judgement the code can't show: product direction, security posture, and saying no to a change that passes every check.",
			},
			{
				type: "quote",
				text: "The agent opens the pull request. A person decides whether it merges.",
			},
		],
	},
	{
		slug: "speed-insights-behind-reverse-proxy",
		date: "2026-11-19",
		kind: "note",
		title: "Set up Speed Insights behind a reverse proxy with multiple Vercel projects",
		summary:
			"How to run Speed Insights and Web Analytics when a reverse proxy (Akamai, Cloudflare) routes paths on one domain to different Vercel projects.",
		tags: ["Vercel", "Speed Insights", "Web Analytics"],
		permalink: false,
		body: [],
		external: {
			href: "https://vercel.com/kb/fde/speed-insights-behind-reverse-proxy",
			site: "vercel.com",
			series: "FDE Field Notes",
		},
	},
	{
		slug: "link-nextjs-isr-guide",
		date: "2026-10-14",
		kind: "link",
		title: "The Next.js ISR guide",
		link: {
			href: "https://nextjs.org/docs/app/guides/incremental-static-regeneration",
			label: "Incremental Static Regeneration (ISR), Next.js docs",
		},
		tags: ["Next.js", "Caching", "E-commerce"],
		permalink: false,
		body: [
			{
				type: "p",
				text: "The page I send people most when a catalogue is too big to build on every deploy. It covers time-based and on-demand revalidation side by side, which makes the trade-off easy to see.",
			},
			{
				type: "p",
				text: "My take for product data: start with on-demand revalidation driven by the commerce webhook, and keep a long time-based revalidate only as a safety net for missed webhooks.",
			},
		],
	},
	{
		slug: "til-give-agents-a-check-command",
		date: "2026-09-18",
		kind: "til",
		title: "Give the agent the command that proves it worked",
		tags: ["Agents", "Engineering practice"],
		permalink: false,
		body: [
			{
				type: "p",
				text: "Small thing that changed how I write tasks for coding agents: put the exact check command in the task, for example pnpm test -- size-picker, not just \"make sure it works\".",
			},
			{
				type: "p",
				text: "The agent runs it before opening the pull request, and the description can say which command passed. Reviewing then starts from a known state: I read the diff and the test, instead of first working out whether it even runs.",
			},
		],
	},
	{
		slug: "fixing-core-web-vitals-on-product-pages",
		date: "2026-03-12",
		kind: "note",
		title: "Fixing Core Web Vitals on product pages",
		summary: "Where the LCP on a product page goes, and the three changes that win it back.",
		tags: ["Performance", "Next.js", "E-commerce"],
		permalink: true,
		body: [
			{
				type: "p",
				text: "On most product pages the largest contentful paint is the main product image. When LCP is slow, the time usually goes to one of three places: waiting for the HTML, finding the image late, or downloading an image bigger than it needs to be.",
			},
			{ type: "h2", text: "Find where the time goes", id: "find-where-the-time-goes" },
			{
				type: "p",
				text: "Start with field data, then reproduce in the lab. A throttled trace splits LCP into server response, load delay, load time and render delay, and each points to a different fix.",
			},
			{
				type: "ul",
				items: [
					"Long server response: the page renders on every request when it could be cached.",
					"Long load delay: the browser found the image late, often because client-side code sets it.",
					"Long load time: the image file is too large for the slot it fills.",
				],
			},
			{ type: "h2", text: "The three changes", id: "the-three-changes" },
			{
				type: "p",
				text: "Serve the page from cache: product pages change rarely compared with how often they're viewed, so render them statically and revalidate on change. Render the main image in the server HTML and mark it as priority, so it's preloaded instead of waiting for JavaScript. And give it accurate sizes, so the browser picks a file that matches the slot rather than the largest one available.",
			},
			{
				type: "code",
				lang: "tsx",
				filename: "app/products/[handle]/product-image.tsx",
				code: `import Image from "next/image";

type Props = { src: string; alt: string; width: number; height: number };

export function ProductImage({ src, alt, width, height }: Props) {
  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      priority
      sizes="(min-width: 1024px) 50vw, 100vw"
      className="product-image"
    />
  );
}`,
			},
			{ type: "h2", text: "Check it held", id: "check-it-held" },
			{
				type: "p",
				text: "Lab numbers improve the day a change ships. Field data takes weeks to move, so keep watching it, and look at the slowest pages as well as the median.",
			},
			{
				type: "p",
				text: "Check the other two metrics too: a late banner above the fold can shift the layout, and INP suffers when the add to cart button waits on a big client bundle.",
			},
		],
	},
	{
		slug: "caching-a-large-catalogue-with-isr",
		date: "2026-01-28",
		kind: "note",
		title: "Caching a large catalogue with ISR",
		summary: "Revalidating tens of thousands of product pages without hammering the commerce API.",
		tags: ["Caching", "Next.js", "E-commerce"],
		permalink: true,
		body: [
			{
				type: "p",
				text: "A large catalogue can't be built in one go on every deploy, and it shouldn't be rendered on every request either. Incremental Static Regeneration sits in between: pages are generated on first request, cached, and refreshed when their data changes.",
			},
			{ type: "h2", text: "Build less up front", id: "build-less-up-front" },
			{
				type: "p",
				text: "Prebuild only what matters most at launch, like best sellers and main categories, and let the rest render on first visit. Builds stay short and the commerce API isn't asked for the whole catalogue at once.",
			},
			{
				type: "p",
				text: "The first visitor to a page that wasn't prebuilt waits for the render, so keep it fast: fetch what's above the fold, keep reviews out of the critical path, and return a proper not found for products that are gone.",
			},
			{ type: "h2", text: "Revalidate on change, not on a timer", id: "revalidate-on-change" },
			{
				type: "p",
				text: "Time-based revalidation is easy to set up, but with many pages it means many requests to the commerce API whether or not anything changed. Tagging fetches by product and revalidating that tag from a webhook refreshes only what changed.",
			},
			{
				type: "code",
				lang: "ts",
				filename: "app/api/revalidate/route.ts",
				code: `import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const secret = request.headers.get("x-webhook-secret");
  if (secret !== process.env.COMMERCE_WEBHOOK_SECRET) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const { handles } = (await request.json()) as { handles: string[] };
  for (const handle of handles) {
    revalidateTag(\`product:\${handle}\`);
  }

  return NextResponse.json({ ok: true, revalidated: handles.length });
}`,
			},
			{
				type: "p",
				text: "On the read side every product fetch carries the same tag, so the webhook and the page agree on what a product is.",
			},
			{ type: "h2", text: "Protect the API, then watch it", id: "protect-the-api" },
			{
				type: "ul",
				items: [
					"Batch webhook events so a bulk price update becomes a few calls, not one per product.",
					"Share fetches between the product page and components that need the same data.",
					"Keep a fallback for a slow API, so a stale page is served instead of an error.",
				],
			},
			{
				type: "p",
				text: "Once it's live, watch the cache hit rate, requests reaching the commerce API, and how long an admin change takes to show up. If that's slow, check the webhook first; logging every revalidation with its handles makes misses easy to trace.",
			},
		],
	},
	{
		slug: "moving-a-storefront-to-vercel",
		date: "2025-11-04",
		kind: "note",
		title: "Moving a storefront to Vercel",
		summary: "A migration checklist from the first preview deploy to the DNS switch.",
		tags: ["Migration", "Vercel", "E-commerce"],
		permalink: true,
		body: [
			{
				type: "p",
				text: "Moving a storefront is mostly about removing surprises. This is the order that tends to work: get a preview running, match production behaviour, then move traffic in a way you can undo.",
			},
			{ type: "h2", text: "First preview deploy", id: "first-preview-deploy" },
			{
				type: "ol",
				items: [
					"Import the repo and let the framework preset detect the build.",
					"Copy environment variables per environment: development, preview and production.",
					"Deploy a preview and click through the main flows: search, product page, cart and checkout.",
				],
			},
			{ type: "h2", text: "Match production", id: "match-production" },
			{
				type: "p",
				text: "Most differences show up in redirects, headers and caching. Old URLs need to keep working, and the redirect list is always longer than anyone expects.",
			},
			{
				type: "code",
				lang: "ts",
				filename: "next.config.ts",
				code: `import type { NextConfig } from "next";
import legacyRedirects from "./redirects.json";

const config: NextConfig = {
  async redirects() {
    return legacyRedirects.map(({ from, to }) => ({
      source: from,
      destination: to,
      permanent: true,
    }));
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [{ key: "X-Frame-Options", value: "SAMEORIGIN" }],
      },
    ];
  },
};

export default config;`,
			},
			{
				type: "p",
				text: "Script a check that requests every old URL on the preview and compares status and location. Compare caching headers too: a separate CDN and the framework rarely agree on defaults.",
			},
			{ type: "h2", text: "The DNS switch, and after", id: "the-dns-switch" },
			{
				type: "ul",
				items: [
					"Lower the DNS TTL a few days before.",
					"Add the domain to the project and check the certificate is issued.",
					"Switch during a quiet period with the old host still running.",
					"Watch error rates and checkout completion for the first hours, with the rollback steps written down.",
				],
			},
			{
				type: "p",
				text: "Afterwards, turn the old host off once its traffic stops, raise the TTL again, and move any scheduled jobs still pointing at it.",
			},
		],
	},
];

/** The feed's order: real, published entries first, then the samples, each newest first. */
export function feedOrder(): DumpEntry[] {
	return [...DUMP.filter((entry) => entry.external), ...DUMP.filter((entry) => !entry.external)];
}

export function dumpBySlug(slug: string): DumpEntry | undefined {
	return DUMP.find((entry) => entry.slug === slug);
}

/** Entries with their own page, newest first. */
export function permalinkEntries(): DumpEntry[] {
	return DUMP.filter((entry) => entry.permalink);
}

function blockText(block: Block): string {
	switch (block.type) {
		case "ul":
		case "ol":
			return block.items.join(" ");
		case "code":
			return block.code;
		default:
			return block.text;
	}
}

export function wordCount(entry: Pick<DumpEntry, "body">): number {
	return entry.body
		.map(blockText)
		.join(" ")
		.split(/\s+/)
		.filter(Boolean).length;
}

/** Words / 220 (code included), rounded up, at least 1. */
export function readingMinutes(entry: Pick<DumpEntry, "body">): number {
	return Math.max(1, Math.ceil(wordCount(entry) / 220));
}

/** Neighbours among permalink entries only: `newer` was published after this one, `older` before. */
export function adjacentPermalinks(slug: string): { newer: DumpEntry | null; older: DumpEntry | null } {
	const entries = permalinkEntries();
	const index = entries.findIndex((entry) => entry.slug === slug);
	if (index === -1) return { newer: null, older: null };
	return { newer: entries[index - 1] ?? null, older: entries[index + 1] ?? null };
}
