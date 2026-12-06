// Sample content for the terminal prototype.
// Every post, TIL and /uses entry below is PLACEHOLDER copy, written to show the
// layout. Replace it with real writing before this goes live.

export const BASE = "/prototypes/terminal";

export const profile = {
	name: "Dawid Dao Xuan",
	handle: "dawid",
	host: "daoxuan.dev",
	role: "Forward Deployed Engineer at Vercel",
	bio: "5+ years building high-performance e-commerce storefronts with Next.js.",
	location: "London, UK",
} as const;

export type SocialId = "github" | "x" | "linkedin";

export type Social = {
	id: SocialId;
	label: string;
	handle: string;
	href: string;
};

export const socials: Social[] = [
	{
		id: "github",
		label: "GitHub",
		handle: "go.daoxuan.dev/github",
		href: "https://go.daoxuan.dev/github?utm_source=website",
	},
	{
		id: "x",
		label: "X",
		handle: "go.daoxuan.dev/x",
		href: "https://go.daoxuan.dev/x?utm_source=website",
	},
	{
		id: "linkedin",
		label: "LinkedIn",
		handle: "go.daoxuan.dev/linkedin",
		href: "https://go.daoxuan.dev/linkedin?utm_source=website",
	},
];

export type SectionId = "blog" | "uses" | "til";

export type Section = {
	id: SectionId;
	href: string;
	description: string;
};

export const sections: Section[] = [
	{ id: "blog", href: `${BASE}/blog`, description: "long-form notes" },
	{ id: "uses", href: `${BASE}/uses`, description: "hardware, editor, stack" },
	{ id: "til", href: `${BASE}/til`, description: "today I learned" },
];

export type Block =
	| { type: "p"; text: string }
	| { type: "h2"; text: string }
	| { type: "code"; lang: string; filename?: string; code: string };

export type Post = {
	slug: string;
	title: string;
	date: string; // ISO yyyy-mm-dd
	summary: string;
	tags: string[];
	placeholder: true;
	body: Block[];
};

export const posts: Post[] = [
	{
		slug: "storefront-black-friday",
		title: "Keeping a storefront fast on Black Friday",
		date: "2026-11-18",
		summary:
			"What I check, a week out, on a Next.js storefront that is about to get ten times its normal traffic.",
		tags: ["nextjs", "e-commerce", "performance"],
		placeholder: true,
		body: [
			{
				type: "p",
				text: "Placeholder post. Every November the same question comes up: will the storefront hold? After five years of shipping commerce sites on Next.js, my answer is that it holds when most requests never reach your origin. The work is making sure that is true before the traffic arrives, not during.",
			},
			{
				type: "p",
				text: "The first pass is boring and pays the most. List every route, mark which ones can be static, and check that they really are. A product page that reads cookies to show a currency switcher is dynamic, even if the product never changes.",
			},
			{
				type: "h2",
				text: "Make the cache key explicit",
			},
			{
				type: "p",
				text: "Personalisation belongs at the edges of the page. Keep the product data cached and tagged, and revalidate by tag when the catalogue changes, instead of on a timer that guesses.",
			},
			{
				type: "code",
				lang: "ts",
				filename: "lib/catalog.ts",
				code: `import { unstable_cache } from "next/cache";

export const getProduct = unstable_cache(
  async (handle: string) => {
    const res = await fetch(\`\${process.env.COMMERCE_API}/products/\${handle}\`);
    if (!res.ok) throw new Error(\`product \${handle}: \${res.status}\`);
    return res.json() as Promise<Product>;
  },
  ["product"],
  { tags: ["catalog"], revalidate: false },
);`,
			},
			{
				type: "p",
				text: "Then load test the real thing. Not the homepage on a warm cache, but a cold deploy with a crawl of the top 500 product URLs. The numbers you get there are the numbers you will see at 00:01 on Friday.",
			},
		],
	},
	{
		slug: "what-an-fde-does",
		title: "What a forward deployed engineer actually does",
		date: "2026-10-02",
		summary:
			"Half engineer, half translator: sitting with a customer's team until their app runs the way it should on Vercel.",
		tags: ["career", "vercel"],
		placeholder: true,
		body: [
			{
				type: "p",
				text: "Placeholder post. When I tell people I am a forward deployed engineer at Vercel, the next question is usually whether that is sales or engineering. It is engineering, done inside someone else's codebase, on their deadline.",
			},
			{
				type: "p",
				text: "A typical week starts with a repo I have never seen. By Wednesday I know where the slow pages are and why. By Friday there is a pull request, a short write-up for their team, and a list of things we should fix in the platform so the next customer never hits the same wall.",
			},
			{
				type: "p",
				text: "Most of the first day goes on reading build output and request logs. A few commands do a lot of the work:",
			},
			{
				type: "code",
				lang: "sh",
				code: `# which routes are static, which are dynamic, and how big they are
pnpm next build | tee build.log
grep -E "^(├|└)" build.log

# what the CDN actually returned for a page
curl -sI https://shop.example.com/products/blue-mug | grep -i -E "x-vercel-cache|age|cache-control"`,
			},
			{
				type: "p",
				text: "The part nobody warns you about is the writing. Every engagement ends with notes a team can act on without me in the room, which is harder than the code.",
			},
		],
	},
	{
		slug: "ppr-product-pages",
		title: "Partial prerendering for product pages",
		date: "2026-08-21",
		summary:
			"A static shell for the product, a streamed hole for price and stock. Notes from moving one page over.",
		tags: ["nextjs", "ppr", "react"],
		placeholder: true,
		body: [
			{
				type: "p",
				text: "Placeholder post. Product pages are the classic awkward case. Ninety percent of the page is the same for everyone, and the ten percent that is not (price, stock, delivery estimate) is exactly what blocks the whole render.",
			},
			{
				type: "p",
				text: "Partial prerendering splits the two. The shell is built once and served from the edge, and the dynamic part streams into a Suspense boundary on the same response.",
			},
			{
				type: "code",
				lang: "tsx",
				filename: "app/products/[handle]/page.tsx",
				code: `export const experimental_ppr = true;

export default async function ProductPage({ params }: Props) {
  const { handle } = await params;
  const product = await getProduct(handle); // cached, tagged "catalog"

  return (
    <article>
      <Gallery images={product.images} />
      <h1>{product.title}</h1>
      <Suspense fallback={<PriceSkeleton />}>
        <LivePrice handle={handle} />
      </Suspense>
    </article>
  );
}`,
			},
			{
				type: "p",
				text: "The catch is discipline. One stray cookies() call above the boundary and the whole page goes dynamic again. I now keep a test that builds the route and fails if it is not marked as partially prerendered.",
			},
		],
	},
	{
		slug: "reading-cache-headers",
		title: "Reading cache headers like a stack trace",
		date: "2026-06-09",
		summary:
			"x-vercel-cache, age and cache-control tell you most of what went wrong with a slow page. Here is how I read them.",
		tags: ["caching", "debugging"],
		placeholder: true,
		body: [
			{
				type: "p",
				text: "Placeholder post. When a page is slow, the response headers are the first thing I read, before any profiler. They are the CDN telling you, in three lines, what it decided and why.",
			},
			{
				type: "code",
				lang: "sh",
				code: `$ curl -sI https://shop.example.com/collections/sale
cache-control: public, max-age=0, must-revalidate
x-vercel-cache: MISS
age: 0`,
			},
			{
				type: "p",
				text: "A MISS with age 0 on a page that should be static means something on the route opted it out of the cache. Nine times out of ten it is a header read, a search param, or a fetch with no-store buried three components deep.",
			},
			{
				type: "p",
				text: "STALE is fine and usually what you want: the visitor got a fast response and the page is being rebuilt behind them. HIT with a large age is the goal. Anything else is worth a ticket.",
			},
		],
	},
];

export type Til = {
	slug: string;
	date: string;
	title: string;
	body: string;
	code?: { lang: string; code: string };
	tags: string[];
	placeholder: true;
};

export const tils: Til[] = [
	{
		slug: "css-has-empty-state",
		date: "2026-11-28",
		title: "Empty states with :has()",
		body: "A list can show its own empty message without any JavaScript, by styling the sibling when the list has no items.",
		code: {
			lang: "css",
			code: `.cart:not(:has(li)) + .empty-message {
  display: block;
}`,
		},
		tags: ["css"],
		placeholder: true,
	},
	{
		slug: "git-worktree-review",
		date: "2026-11-12",
		title: "Review a PR in a worktree",
		body: "git worktree gives a second checkout of the same repo, so I can review a branch without stashing what I am working on.",
		code: {
			lang: "sh",
			code: `git worktree add ../review origin/feature-x
cd ../review && pnpm install && pnpm dev`,
		},
		tags: ["git"],
		placeholder: true,
	},
	{
		slug: "promise-withresolvers",
		date: "2026-10-19",
		title: "Promise.withResolvers()",
		body: "No more hoisting resolve out of a Promise constructor. It ships in every evergreen browser and in Node 22.",
		code: {
			lang: "ts",
			code: `const { promise, resolve, reject } = Promise.withResolvers<Response>();
socket.once("reply", resolve);
socket.once("error", reject);
return promise;`,
		},
		tags: ["javascript"],
		placeholder: true,
	},
	{
		slug: "intl-relative-time",
		date: "2026-09-30",
		title: "Intl.RelativeTimeFormat for '3 days ago'",
		body: "The platform formats relative dates in every locale, so a date library is not needed just for this.",
		code: {
			lang: "ts",
			code: `new Intl.RelativeTimeFormat("en", { numeric: "auto" }).format(-1, "day");
// "yesterday"`,
		},
		tags: ["javascript", "i18n"],
		placeholder: true,
	},
	{
		slug: "vercel-cache-header",
		date: "2026-09-04",
		title: "x-vercel-cache: PRERENDER",
		body: "PRERENDER means the response came from the build output and the CDN has not cached it yet. The next request in that region is the one that tells you if caching works.",
		tags: ["vercel", "caching"],
		placeholder: true,
	},
];

export type UsesGroup = {
	id: string;
	items: { key: string; value: string; note?: string }[];
};

export const uses: UsesGroup[] = [
	{
		id: "hardware",
		items: [
			{ key: "laptop", value: 'MacBook Pro 14" M3 Max, 36GB' },
			{ key: "display", value: 'LG UltraFine 27" 5K' },
			{ key: "keyboard", value: "Keychron Q1, Gateron Browns" },
			{ key: "mouse", value: "Logitech MX Master 3S" },
			{ key: "audio", value: "AirPods Pro, Shure MV7 for calls" },
		],
	},
	{
		id: "editor",
		items: [
			{ key: "editor", value: "Cursor", note: "VS Code keybindings" },
			{ key: "theme", value: "Vesper" },
			{ key: "font", value: "Geist Mono, 14px" },
			{ key: "terminal", value: "Ghostty + zsh + starship" },
		],
	},
	{
		id: "stack",
		items: [
			{ key: "framework", value: "Next.js (App Router)" },
			{ key: "language", value: "TypeScript, strict" },
			{ key: "styling", value: "Tailwind CSS v4" },
			{ key: "hosting", value: "Vercel" },
			{ key: "packages", value: "pnpm" },
			{ key: "ai", value: "AI SDK + Claude" },
		],
	},
	{
		id: "apps",
		items: [
			{ key: "launcher", value: "Raycast" },
			{ key: "notes", value: "Obsidian" },
			{ key: "browser", value: "Arc" },
		],
	},
];

export function getPost(slug: string): Post | undefined {
	return posts.find((post) => post.slug === slug);
}

export function readingMinutes(post: Post): number {
	const words = post.body
		.map((block) => (block.type === "code" ? block.code : block.text))
		.join(" ")
		.split(/\s+/)
		.filter(Boolean).length;
	return Math.max(1, Math.round(words / 220));
}

export function postSize(post: Post): number {
	return post.body.reduce(
		(total, block) =>
			total + (block.type === "code" ? block.code.length : block.text.length),
		0,
	);
}

const MONTHS = [
	"Jan",
	"Feb",
	"Mar",
	"Apr",
	"May",
	"Jun",
	"Jul",
	"Aug",
	"Sep",
	"Oct",
	"Nov",
	"Dec",
];

// "2026-11-18" -> "Nov 18 2026", the way ls -la prints an old file.
export function lsDate(iso: string): string {
	const [year, month, day] = iso.split("-");
	return `${MONTHS[Number(month) - 1]} ${day.padStart(2, " ")} ${year}`;
}
