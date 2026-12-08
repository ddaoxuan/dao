import type { StaticImageData } from "next/image";

import enterpriseCommerce from "./_images/enterprise-commerce.jpg";
import landVisualizer from "./_images/land-visualizer.jpg";
import placesVisited from "./_images/places-visited.jpg";
import portrait from "./_images/portrait.jpg";

export const BASE_PATH = "/prototypes/canvas";
export const SITE_URL = "https://www.daoxuan.dev";

export const profile = {
	name: "Dawid Daoxuan",
	role: "Forward Deployed Engineer",
	employer: "Vercel",
	city: "London",
	intro:
		"Forward Deployed Engineer at Vercel, based in London. I've spent 5+ years building e‑commerce storefronts with Next.js.",
	portrait,
};

export type Social = { label: string; href: string };

export const socials: Social[] = [
	{ label: "X", href: "https://go.daoxuan.dev/x" },
	{ label: "LinkedIn", href: "https://go.daoxuan.dev/linkedin" },
	{ label: "GitHub", href: "https://go.daoxuan.dev/github" },
];

export type Shot = {
	id: string;
	title: string;
	line: string;
	image: StaticImageData;
	alt: string;
	href: string;
	repo: string;
	facts?: string[];
};

export const openSource: Shot = {
	id: "enterprise-commerce",
	title: "Blazity/enterprise-commerce",
	line: "A Next.js storefront with Shopify and Algolia.",
	image: enterpriseCommerce,
	alt: "The enterprise-commerce demo store: a hero banner for outdoor gear beside a kayak product card.",
	href: "https://next-enterprise-commerce.vercel.app",
	repo: "https://github.com/Blazity/enterprise-commerce",
	facts: ["708 stars", "2nd largest contributor, 103 commits"],
};

export const projects: Shot[] = [
	{
		id: "land-visualizer",
		title: "land-visualizer",
		line: "Plan a garden over a bird's-eye view of your land.",
		image: landVisualizer,
		alt: "land-visualizer: a 100 by 100 metre plot with an orchard, vegetable beds, a greenhouse, a lawn, a path and a terrace laid out to scale.",
		href: "https://land-visualizer.vercel.app",
		repo: "https://github.com/ddaoxuan/land-visualizer",
	},
	{
		id: "places-visited",
		title: "places-visited",
		line: "A 3D globe of the places we've visited together.",
		image: placesVisited,
		alt: "places-visited: a 3D globe of the Americas floating on a starfield.",
		href: "https://places-visited-olive.vercel.app",
		repo: "https://github.com/ddaoxuan/places-visited",
	},
];

export type Post = { id: string; title: string; date: string; dateTime: string; summary: string };

export const posts: Post[] = [
	{
		id: "core-web-vitals",
		title: "Fixing Core Web Vitals on product pages",
		date: "Mar 2026",
		dateTime: "2026-03",
		summary: "What moved LCP and INP on a heavy product detail page.",
	},
	{
		id: "isr-catalogue",
		title: "Caching a large catalogue with ISR",
		date: "Jan 2026",
		dateTime: "2026-01",
		summary: "Revalidating thousands of product pages without a full rebuild.",
	},
	{
		id: "moving-to-vercel",
		title: "Moving a storefront to Vercel",
		date: "Nov 2025",
		dateTime: "2025-11",
		summary: "Notes from migrating a live shop, one route at a time.",
	},
];

export const work = [
	{ id: "role-1", label: "Role, Company, years" },
	{ id: "role-2", label: "Role, Company, years" },
];

export const about = [
	"I work with commerce teams building on Vercel, mostly on performance, caching and migrations.",
	"Before Vercel I spent five years building storefronts with Next.js; enterprise-commerce is the one you can read.",
];
