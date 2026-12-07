import commerceShot from "../_images/commerce.jpg";
import landShot from "../_images/land.jpg";
import placesShot from "../_images/places.jpg";
import smakiDesktop from "../_images/smaki-desktop.jpg";
import smakiDetail from "../_images/smaki-detail.jpg";
import smakiMobile from "../_images/smaki-mobile.jpg";
import type { ProjectEntry } from "./types";

// Facts come from the live sites, their public repos (package.json) and the brief. Unknowns are null.
export const PROJECTS: ProjectEntry[] = [
	{
		kind: "project",
		slug: "smakiazjisiemianowice",
		title: "Smaki Azji",
		summary: "The website for my cousin’s Thai and Vietnamese restaurant in Siemianowice Śląskie. I built it and run it.",
		period: null,
		tone: "field",
		facts: [
			{ term: "Site", detail: "smakiazjisiemianowice.pl" },
			{ term: "Ownership", detail: "Built and run end to end" },
			{ term: "Language", detail: "Polish" },
		],
		context: [
			"Smaki Azji is a family Thai and Vietnamese restaurant on ul. Śląska in Siemianowice Śląskie, open every day for eating in and takeaway.",
			"The site is where people read the menu, find the restaurant and order takeaway.",
		],
		owned: ["The whole site, end to end: design, build and keeping it running."],
		built: [
			"A home page with a background video and sliders of recommended dishes and categories.",
			"A menu in 19 categories, a page for every category and a page for every dish, with its description, price and similar dishes.",
			"Takeaway ordering through an embedded Pyszne.pl widget, with an order bar at the top of every page.",
			"A contact page with a map, opening hours, phone and email, and answers to common questions.",
		],
		impact: null,
		stack: ["Next.js (App Router)", "Vercel", "Vercel Blob"],
		links: [{ label: "Open the site", href: "https://smakiazjisiemianowice.pl/" }],
		shots: [
			{ src: smakiDesktop, alt: "Smaki Azji home page on desktop: noodles lifted from a flaming wok behind the restaurant’s name, under an orange order bar.", kind: "desktop" },
			{ src: smakiDetail, alt: "Smaki Azji menu page with the Pyszne.pl ordering box and cards for new dishes.", kind: "desktop" },
			{ src: smakiMobile, alt: "Smaki Azji home page on a phone.", kind: "mobile" },
		],
	},
	{
		kind: "project",
		slug: "enterprise-commerce",
		title: "enterprise-commerce",
		owner: "Blazity/",
		summary: "An open-source Next.js storefront with Shopify and Algolia. I’m its second largest contributor.",
		period: null,
		tone: "paper",
		facts: [
			{ term: "Stars", detail: "708" },
			{ term: "My commits", detail: "103, second largest contributor" },
		],
		context: ["An open-source starter from Blazity for large Next.js storefronts, with Shopify as the commerce backend and Algolia for search."],
		owned: null,
		built: null,
		impact: null,
		stack: ["Next.js", "Shopify", "Algolia"],
		links: [
			{ label: "Open the demo", href: "https://next-enterprise-commerce.vercel.app" },
			{ label: "Source on GitHub", href: "https://github.com/Blazity/enterprise-commerce" },
		],
		shots: [{ src: commerceShot, alt: "The enterprise-commerce demo storefront: a kayak hero, category menu and search.", kind: "desktop" }],
	},
	{
		kind: "project",
		slug: "land-visualizer",
		title: "land-visualizer",
		summary: "Plan a garden over a bird’s-eye view of your land.",
		period: null,
		tone: "night",
		facts: [{ term: "Interface", detail: "Polish" }],
		context: ["A small planner for a plot of land: set its size in metres, add what you want on it and move things around at scale."],
		owned: ["Everything: the idea, the design and the code."],
		built: [
			"A plot drawn to scale from its width and length in metres.",
			"Elements with their own sizes, dragged into place on the plot.",
			"Saved layouts you can switch between, delete and share.",
		],
		impact: null,
		stack: ["Next.js 14", "nuqs", "react-draggable", "Radix UI", "Tailwind CSS"],
		links: [
			{ label: "Open the app", href: "https://land-visualizer.vercel.app" },
			{ label: "Source on GitHub", href: "https://github.com/ddaoxuan/land-visualizer" },
		],
		shots: [{ src: landShot, alt: "land-visualizer with a 100 by 60 metre plot holding a house, terrace, vegetable patch, orchard and greenhouse.", kind: "desktop" }],
	},
	{
		kind: "project",
		slug: "places-visited",
		title: "places-visited",
		summary: "A globe of the countries we’ve been to, pinned and counted.",
		period: null,
		tone: "paper",
		facts: [],
		context: ["A 3D globe you can turn, with a pin and a visit count on each country we’ve been to together."],
		owned: ["Everything: the idea, the design and the code."],
		built: ["A 3D Earth you can drag to turn.", "Pins with a label and a visit count for each country."],
		impact: null,
		stack: ["Next.js 14", "three.js", "React Three Fiber", "drei"],
		links: [
			{ label: "Open the app", href: "https://places-visited-olive.vercel.app" },
			{ label: "Source on GitHub", href: "https://github.com/ddaoxuan/places-visited" },
		],
		shots: [{ src: placesShot, alt: "places-visited: a 3D globe turned to Europe with pins on the United Kingdom, Poland, Spain, Greece and Turkey.", kind: "desktop" }],
	},
];

export function projectBySlug(slug: string) {
	return PROJECTS.find((entry) => entry.slug === slug);
}
