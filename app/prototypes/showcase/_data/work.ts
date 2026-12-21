import type { WorkEntry } from "./types";

// Titles and dates come from LinkedIn (its "Freelance" role is worded self-employed: the site never reads as an offering); what he did comes from his CV. No employer numbers: he keeps
// those private as the company's business data. Anything without a source stays null, and the page leaves it out.
export const WORK: WorkEntry[] = [
	{
		kind: "work",
		slug: "vercel",
		title: "Vercel",
		company: "Vercel",
		positions: [{ title: "Forward Deployed Engineer", terms: "Full-time", from: "2026-07", to: null }],
		summary: "I work with customer teams on AI agents, software factories and Next.js e-commerce.",
		facts: [{ term: "Focus", detail: "AI agents, software factories, Next.js e-commerce" }],
		context: [
			"As a Forward Deployed Engineer I work alongside customer teams on what they build on Vercel.",
			"Two things run side by side: AI agents and the software factories I implement for customers, and Next.js e-commerce. I also keep up with how agentic engineering is practised.",
		],
		owned: null,
		built: null,
		impact: null,
		stack: ["Vercel", "Next.js"],
		links: [{ label: "vercel.com", href: "https://vercel.com" }],
		published: [
			{
				title: "Set up Speed Insights behind a reverse proxy with multiple Vercel projects",
				href: "https://vercel.com/kb/fde/speed-insights-behind-reverse-proxy",
				site: "vercel.com",
				series: "FDE Field Notes",
				date: "2026-11-19",
			},
		],
		shots: [],
	},
	{
		kind: "work",
		slug: "virgin-experience-days",
		title: "Virgin Experience Days",
		company: "Virgin Experience Days",
		positions: [
			{ title: "Senior Developer", terms: "Contract", from: "2024-01", to: "2026-07" },
			{ title: "Frontend Developer", terms: "Full-time", from: "2021-08", to: "2024-01" },
		],
		summary:
			"I helped move Virgin Experience Days’ storefronts from .NET and PHP to Next.js, and made them fast and easy to find in search.",
		facts: [{ term: "Focus", detail: "E-commerce migrations, SEO and web performance" }],
		context: [
			"Virgin Experience Days sells experience gifts online. I joined in 2021 as a frontend developer and from 2024 worked there as a senior developer on contract.",
			"There I worked on moving two large e-commerce platforms off legacy .NET and PHP stacks onto Next.js, and on making their pages fast and easy to find in search, the US storefront included.",
		],
		owned: [
			"Architecture work I led: moving the design system from Styled Components to Tailwind and composable components, restructuring URLs with backward compatibility behind feature flags, and a CI/CD revamp into a monorepo.",
			"Customer-facing apps I led, among them Video Gifting Messages and Gift Card Top-Ups.",
			"Engineering interviews, mentoring, onboarding and internal technical workshops.",
		],
		built: [
			"Core work on moving two e-commerce platforms from .NET and PHP to Next.js.",
			"A microfrontend architecture, with routing and internal linking across the apps.",
			"Algolia instant search, adapted to the Next.js router.",
			"An adapter layer over Prismic for custom provider integrations.",
			"An event-driven system on AWS that invalidates caches across distributed systems.",
			"Parts of the GraphQL Products API, and a say in system architecture decisions.",
		],
		impact: [
			"Organic traffic and revenue grew year on year after the SEO and performance work.",
			"Virgin Experience Days reached #1 on Google for “spa days” for the first time, and for other high-volume keywords.",
			"The US storefront responded faster and served smaller pages. Google crawled and indexed more of it, and far more of its pages passed Core Web Vitals.",
		],
		stack: ["Next.js", "Vercel", "AWS", "Terraform", "SAM", "GraphQL", "Algolia", "Prismic", "Commercetools"],
		links: [{ label: "virginexperiencedays.co.uk", href: "https://www.virginexperiencedays.co.uk" }],
		shots: [],
	},
	{
		kind: "work",
		slug: "devzone",
		title: "Devzone",
		company: "Devzone",
		positions: [{ title: "React Developer", terms: "Full-time", from: "2019-01", to: "2021-08" }],
		summary:
			"React front ends: a food event platform, a content site on AMP, and The Great Courses’ move from Magento to React.",
		facts: [],
		context: [
			"At Devzone I was a React developer on several products, from a single-page app to a content site and an e-commerce migration.",
		],
		owned: ["Top11, a content platform built for speed, as its only developer."],
		built: [
			"A React single-page app for a food event platform, on GraphQL APIs.",
			"Top11, a performance-focused content platform built with AMP.",
			"Part of The Great Courses’ e-commerce move from Magento to React and Styled Components.",
		],
		impact: null,
		stack: ["React", "GraphQL", "AMP", "Styled Components"],
		links: [],
		shots: [],
	},
	{
		kind: "work",
		slug: "self-employed",
		title: "Self-employed",
		page: false,
		company: null,
		positions: [{ title: "JavaScript Developer", terms: "Self-employed", from: "2016-01", to: "2019-07" }],
		summary: "Websites for local businesses, among them restaurants and independent professionals.",
		facts: [],
		context: ["I worked for myself from 2016 to 2019, before Devzone and into my first months there."],
		owned: null,
		built: null,
		impact: null,
		stack: ["JavaScript", "React"],
		links: [],
		shots: [],
	},
];
