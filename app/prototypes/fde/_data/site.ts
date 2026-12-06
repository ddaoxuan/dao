export const BASE_PATH = "/prototypes/fde";

// Change this one value to move the local-time widget to another city.
export const LOCATION = {
	city: "London",
	timeZone: "Europe/London",
} as const;

export const site = {
	name: "Dawid Dao Xuan",
	role: "Forward Deployed Engineer",
	company: "Vercel",
	bio: "Forward Deployed Engineer at Vercel. 5+ years building high-performance e-commerce storefronts with Next.js.",
	longBio:
		"I sit with customer teams and ship with them: migrations, cache strategy, Core Web Vitals and the odd 2am incident. Before that I spent 5+ years building high-performance e-commerce storefronts with Next.js.",
	// Placeholder address for the prototype. Swap for a real booking link.
	bookChatHref: "mailto:hello@daoxuan.dev?subject=Let%27s%20chat",
	socials: [
		{
			id: "x",
			label: "X / Twitter",
			href: "https://go.daoxuan.dev/x?utm_source=website",
		},
		{
			id: "linkedin",
			label: "LinkedIn",
			href: "https://go.daoxuan.dev/linkedin?utm_source=website",
		},
		{
			id: "github",
			label: "GitHub",
			href: "https://go.daoxuan.dev/github?utm_source=website",
		},
	],
} as const;

export const nav = [
	{ href: BASE_PATH, label: "Overview" },
	{ href: `${BASE_PATH}/blog`, label: "Blog" },
	{ href: `${BASE_PATH}/notes`, label: "Field notes" },
	{ href: `${BASE_PATH}/talks`, label: "Talks" },
] as const;

export function formatDate(iso: string) {
	return new Intl.DateTimeFormat("en-GB", {
		day: "2-digit",
		month: "short",
		year: "numeric",
		timeZone: "UTC",
	}).format(new Date(iso));
}
