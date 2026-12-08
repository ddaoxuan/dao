// Facts only. Anything unknown is a quiet slot (see `slots`), listed in the PR
// for the owner to fill, never invented copy.

export const SITE_URL = "https://www.daoxuan.dev";
export const BASE_PATH = "/prototypes/profile";

export const profile = {
	name: "Dawid Daoxuan",
	role: "Forward Deployed Engineer",
	employer: { name: "Vercel", url: "https://vercel.com" },
	location: { city: "London", country: "GB" },
	experience: "5+ years building high-performance e-commerce storefronts with Next.js",
	links: [
		{ label: "X", href: "https://go.daoxuan.dev/x?utm_source=website" },
		{ label: "LinkedIn", href: "https://go.daoxuan.dev/linkedin?utm_source=website" },
		{ label: "GitHub", href: "https://go.daoxuan.dev/github?utm_source=website" },
	],
} as const;

/** Same profiles without tracking params, for schema.org `sameAs`. */
export const sameAs = [
	"https://go.daoxuan.dev/x",
	"https://go.daoxuan.dev/linkedin",
	"https://go.daoxuan.dev/github",
];

export const knowsAbout = [
	"Next.js",
	"React",
	"Vercel",
	"Web performance",
	"Core Web Vitals",
	"E-commerce storefronts",
	"Caching and Incremental Static Regeneration",
];

/**
 * Facts the owner has not given yet. Each renders as a quiet blank
 * (`<Fill>`), at most two a page, and is listed in the PR for the owner.
 */
export const slots = {
	email: "Email to come",
	earlierRoles: "Earlier roles to come",
} as const;

export function absoluteUrl(path = ""): string {
	return `${SITE_URL}${BASE_PATH}${path}`;
}
