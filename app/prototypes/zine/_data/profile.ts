export const ZINE_BASE = "/prototypes/zine";

export const profile = {
	name: "Dawid",
	fullName: "Dawid Dao Xuan",
	role: "Forward Deployed Engineer at Vercel",
	experience: "5+ years building high-performance e-commerce storefronts with Next.js",
	location: "London, UK",
} as const;

export type SocialNetwork = "x" | "linkedin" | "github";

export const socialLinks: { network: SocialNetwork; label: string; href: string }[] = [
	{
		network: "x",
		label: "Follow on X",
		href: "https://go.daoxuan.dev/x?utm_source=website",
	},
	{
		network: "linkedin",
		label: "Connect on LinkedIn",
		href: "https://go.daoxuan.dev/linkedin?utm_source=website",
	},
	{
		network: "github",
		label: "Code on GitHub",
		href: "https://go.daoxuan.dev/github?utm_source=website",
	},
];
