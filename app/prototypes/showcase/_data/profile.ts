export const PROFILE = {
	name: "Dawid Dao Xuan",
	role: "Forward Deployed Engineer",
	company: "Vercel",
	city: "London",
	tagline: "AI agents, software factories, Next.js e-commerce.",
	lead: "Forward Deployed Engineer at Vercel, based in London.",
	portrait: "https://github.com/ddaoxuan.png",
};

/** The go.daoxuan.dev short links are the hrefs; the canonical profile URLs feed JSON-LD sameAs. */
export const SOCIAL = [
	{ label: "X", handle: "@dawiddaoxuan", href: "https://go.daoxuan.dev/x", canonical: "https://x.com/dawiddaoxuan" },
	{ label: "GitHub", handle: "ddaoxuan", href: "https://go.daoxuan.dev/github", canonical: "https://github.com/ddaoxuan" },
	{
		label: "LinkedIn",
		handle: "dawid-dao-xuan",
		href: "https://go.daoxuan.dev/linkedin",
		canonical: "https://www.linkedin.com/in/dawid-dao-xuan",
	},
] as const;

export const SAME_AS = SOCIAL.map((link) => link.canonical);
