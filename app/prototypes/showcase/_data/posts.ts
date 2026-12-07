// Sample posts: placeholders written to show the reading layout until the real ones exist.
// Plain TS, no MDX. Every post is marked `sample: true` and the pages say so.

export type Block =
	| { type: "p"; text: string }
	| { type: "h2"; text: string; id: string }
	| { type: "h3"; text: string; id: string }
	| { type: "ul"; items: string[] }
	| { type: "ol"; items: string[] }
	| { type: "code"; lang: string; filename?: string; code: string }
	| { type: "quote"; text: string }
	| { type: "note"; text: string };

export type Post = {
	slug: string;
	title: string;
	/** ISO date, YYYY-MM-DD. */
	date: string;
	summary: string;
	sample: true;
	tags: string[];
	body: Block[];
};

const SAMPLE_NOTE =
	"Sample post. This text shows how a post reads on this site; a real post will replace it.";

/** Newest first. */
export const POSTS: Post[] = [
	{
		slug: "what-a-software-factory-is",
		title: "What a software factory is",
		date: "2026-11-20",
		summary: "Coding agents that take well-specified work to a pull request, with CI and people deciding what merges.",
		sample: true,
		tags: ["Agents", "Engineering practice"],
		body: [
			{ type: "note", text: SAMPLE_NOTE },
			{
				type: "p",
				text: "A software factory is a set-up where coding agents pick up well-specified work, make the change in a sandbox, and open a pull request. CI and a human review gate then decide what merges. The agents do the typing. The team still decides what gets built and what ships.",
			},
			{
				type: "p",
				text: "The word factory can suggest something fully automatic. In practice it is closer to a well-run queue: work goes in as tickets or specs, pull requests come out, and the same checks that apply to a person apply to an agent.",
			},
			{ type: "h2", text: "How work moves through it", id: "how-work-moves" },
			{
				type: "ol",
				items: [
					"Someone writes a ticket or spec with a clear outcome and a way to check it.",
					"An agent picks it up and works in an isolated sandbox with the repository checked out.",
					"The agent runs the tests and linters itself, then opens a pull request with a description of what it changed and why.",
					"CI runs the full suite. A person reviews the diff and either merges it, asks for changes, or closes it.",
				],
			},
			{
				type: "p",
				text: "A task can be described in a small file that lives next to the code. The shape below is illustrative, not a specific product's format.",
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
				text: "An agent is only as reliable as the feedback it gets. Before handing work to agents, a customer team usually needs:",
			},
			{
				type: "ul",
				items: [
					"Tests that fail when behaviour breaks, so a green run means something.",
					"CI that finishes in minutes, because agents iterate on its results.",
					"Specs that state the outcome and how to check it, not only the idea.",
					"Small tasks with a clear scope, so a diff can be reviewed in one sitting.",
					"Review rules: who approves what, and which paths always need an owner.",
				],
			},
			{
				type: "p",
				text: "Most of this is ordinary engineering hygiene. Teams that already have it find agents useful quickly. Teams without it tend to spend the first weeks building it, which is useful work in its own right.",
			},
			{ type: "h2", text: "What stays human", id: "what-stays-human" },
			{
				type: "p",
				text: "Deciding what to build, writing or approving the spec, and reviewing the result stay with people. So does anything that needs judgement about trade-offs the code cannot show: product direction, security posture, and when to say no to a change that passes every check.",
			},
			{
				type: "quote",
				text: "The agent opens the pull request. A person decides whether it merges.",
			},
		],
	},
	{
		slug: "fixing-core-web-vitals-on-product-pages",
		title: "Fixing Core Web Vitals on product pages",
		date: "2026-03-12",
		summary: "Where the LCP on a product page goes, and the three changes that won it back.",
		sample: true,
		tags: ["Performance", "Next.js", "E-commerce"],
		body: [
			{ type: "note", text: SAMPLE_NOTE },
			{
				type: "p",
				text: "On most product pages the largest contentful paint is the main product image. When LCP is slow, the time usually goes to one of three places: waiting for the HTML, discovering the image late, or downloading an image that is larger than it needs to be.",
			},
			{ type: "h2", text: "Find where the time goes", id: "find-where-the-time-goes" },
			{
				type: "p",
				text: "Start with field data, then reproduce in the lab. A performance trace of a product page on a throttled connection shows the LCP element and splits its time into server response, resource load delay, resource load time and render delay. Each part points to a different fix.",
			},
			{
				type: "ul",
				items: [
					"A long server response means the page is rendered on every request when it could be cached.",
					"A long load delay means the browser found the image late, often because it is set by client-side code.",
					"A long load time means the image file is too large for the slot it fills.",
				],
			},
			{ type: "h2", text: "The three changes", id: "the-three-changes" },
			{ type: "h3", text: "Serve the page from cache", id: "serve-from-cache" },
			{
				type: "p",
				text: "Product pages change rarely compared with how often they are viewed. Rendering them statically and revalidating on change removes server work from the critical path.",
			},
			{ type: "h3", text: "Let the browser find the image early", id: "find-the-image-early" },
			{
				type: "p",
				text: "Render the main image in the server HTML and mark it as a priority, so it is preloaded instead of waiting for JavaScript.",
			},
			{ type: "h3", text: "Send the right size", id: "send-the-right-size" },
			{
				type: "p",
				text: "Give the image accurate sizes so the browser picks a file that matches the slot, not the largest one available.",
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
				text: "Lab numbers improve the day a change ships. Field data takes longer to move, so keep watching it for a few weeks and check the slowest pages as well as the median.",
			},
			{
				type: "p",
				text: "It is also worth checking the other two metrics while you are there. A priority image with fixed dimensions should not shift the layout, but a late banner or a review widget above the fold can. Interaction to next paint tends to suffer when the size picker or the add to cart button waits on a large client bundle, so keep those components small and load the rest after the page is interactive.",
			},
		],
	},
	{
		slug: "caching-a-large-catalogue-with-isr",
		title: "Caching a large catalogue with ISR",
		date: "2026-01-28",
		summary: "Revalidating tens of thousands of product pages without hammering the commerce API.",
		sample: true,
		tags: ["Caching", "Next.js", "E-commerce"],
		body: [
			{ type: "note", text: SAMPLE_NOTE },
			{
				type: "p",
				text: "A large catalogue cannot be built in one go on every deploy, and it should not be rendered on every request either. Incremental Static Regeneration sits between the two: pages are generated on first request, cached, and refreshed when their data changes.",
			},
			{ type: "h2", text: "Build less up front", id: "build-less-up-front" },
			{
				type: "p",
				text: "Prebuild only the pages that matter most at launch, such as the best sellers and the main categories, and let the rest render on first visit. Build times stay short and the commerce API is not asked for the whole catalogue at once.",
			},
			{
				type: "p",
				text: "The first visitor to a page that was not prebuilt waits for it to render, so that render has to be fast. Fetch only what the page shows above the fold on the server, and keep slower data such as reviews or recommendations out of the critical path. Pages for products that no longer exist should return a proper not found response, so they do not sit in the cache as empty shells.",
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
				text: "On the read side, each product fetch carries the same tag, so the webhook and the page agree on what a product is.",
			},
			{ type: "h2", text: "Protect the API", id: "protect-the-api" },
			{
				type: "ul",
				items: [
					"Batch webhook events so a bulk price update becomes a few calls, not one per product.",
					"Share fetches between the product page and the components that need the same data.",
					"Keep a fallback for when the API is slow, so a stale page is served instead of an error.",
				],
			},
			{ type: "h2", text: "What to watch", id: "what-to-watch" },
			{
				type: "p",
				text: "Once this is live, the useful signals are the cache hit rate for product pages, the number of requests reaching the commerce API, and how long a change in the commerce admin takes to appear on the site. If the last one is too slow, the webhook is usually the place to look: a missed or failed delivery leaves a page stale until something else refreshes it. Logging every revalidation with the handles it covered makes those cases easy to trace.",
			},
		],
	},
	{
		slug: "moving-a-storefront-to-vercel",
		title: "Moving a storefront to Vercel",
		date: "2025-11-04",
		summary: "A migration checklist from the first preview deploy to the DNS switch.",
		sample: true,
		tags: ["Migration", "Vercel", "E-commerce"],
		body: [
			{ type: "note", text: SAMPLE_NOTE },
			{
				type: "p",
				text: "Moving a storefront is mostly about removing surprises. The checklist below is the order that tends to work: get a preview running, match production behaviour, then move traffic in a way that can be undone.",
			},
			{ type: "h2", text: "First preview deploy", id: "first-preview-deploy" },
			{
				type: "ol",
				items: [
					"Import the repository and let the framework preset detect the build.",
					"Copy environment variables per environment: development, preview and production.",
					"Deploy a preview and click through the main flows: search, product page, cart and checkout.",
				],
			},
			{ type: "h2", text: "Match production", id: "match-production" },
			{
				type: "p",
				text: "Most differences show up in redirects, headers and caching. Old URLs need to keep working, and the redirect list is often longer than anyone expects.",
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
				text: "Test the redirect list against the preview with a script that requests every old URL and checks the status and location.",
			},
			{
				type: "p",
				text: "Check caching headers in the same pass. A page that was cached by a separate CDN in front of the old host may now be cached by the framework instead, and the two rarely agree on defaults. Compare the response headers of a few product, category and content pages on both hosts.",
			},
			{ type: "h2", text: "The DNS switch", id: "the-dns-switch" },
			{
				type: "ul",
				items: [
					"Lower the DNS TTL a few days before the switch.",
					"Add the domain to the project and check the certificate is issued.",
					"Switch during a quiet period with the old host still running.",
					"Watch error rates and checkout completion for the first hours, and keep the rollback steps written down.",
				],
			},
			{ type: "h2", text: "After the switch", id: "after-the-switch" },
			{
				type: "p",
				text: "Leave the old host running until traffic to it has stopped, then turn it off. Remove the temporary DNS settings, raise the TTL again, and move any scheduled jobs that still point at the old infrastructure. Finally, write down what differed from the plan, so the next migration starts from a better checklist.",
			},
		],
	},
];

export function postBySlug(slug: string): Post | undefined {
	return POSTS.find((post) => post.slug === slug);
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

/** Words / 220, rounded up, at least 1. */
export function readingMinutes(post: Pick<Post, "body">): number {
	const words = post.body
		.map(blockText)
		.join(" ")
		.split(/\s+/)
		.filter(Boolean).length;
	return Math.max(1, Math.ceil(words / 220));
}

/** Neighbours in time: `newer` is the next post published after this one, `older` the one before. */
export function adjacentPosts(slug: string): { newer: Post | null; older: Post | null } {
	const index = POSTS.findIndex((post) => post.slug === slug);
	if (index === -1) return { newer: null, older: null };
	return { newer: POSTS[index - 1] ?? null, older: POSTS[index + 1] ?? null };
}
