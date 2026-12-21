import commerceShot from "../_images/commerce.jpg";
import landShot from "../_images/land.jpg";
import landDetail from "../_images/land-detail.jpg";
import landMobile from "../_images/land-mobile.jpg";
import listedDesktop from "../_images/listed-desktop.jpg";
import listedDetail from "../_images/listed-detail.jpg";
import listedMobile from "../_images/listed-mobile.jpg";
import placesShot from "../_images/places.jpg";
import placesMobile from "../_images/places-mobile.jpg";
import smakiDesktop from "../_images/smaki-desktop.jpg";
import smakiDetail from "../_images/smaki-detail.jpg";
import smakiMobile from "../_images/smaki-mobile.jpg";
import type { ProjectEntry } from "./types";

// Facts come from the live sites, their public repos (package.json), his CV and the brief. Unknowns are null.
export const PROJECTS: ProjectEntry[] = [
	{
		kind: "project",
		slug: "enterprise-commerce",
		group: "open-source",
		label: "Open source",
		title: "enterprise-commerce",
		owner: "Blazity/",
		summary: "An open-source Next.js storefront with Shopify and Algolia.",
		period: "2024 – 2025",
		tone: "paper",
		facts: [],
		stars: { count: 708, repo: "Blazity/enterprise-commerce", href: "https://github.com/Blazity/enterprise-commerce" },
		context: [
			"An open-source starter from Blazity for large Next.js storefronts, with Shopify as the commerce backend and Algolia for search.",
			"I was a core contributor from 2024 to 2025.",
		],
		owned: ["The starter’s first end-to-end implementation."],
		built: [
			"A generator for large product catalogues, 10,000 products and more, with product enrichment and generated images.",
			"SEO and performance work, CLI tooling and documentation.",
			"Prototypes of AI shopping with the Vercel AI SDK, such as conversational product discovery. They were rolled back when the project changed direction.",
		],
		impact: null,
		stack: ["Next.js", "Vercel", "AI SDK", "Shopify", "Algolia", "Meilisearch"],
		links: [
			{ label: "next-enterprise-commerce.vercel.app", href: "https://next-enterprise-commerce.vercel.app" },
			{ label: "Source on GitHub", href: "https://github.com/Blazity/enterprise-commerce" },
		],
		shots: [
			{
				src: commerceShot,
				alt: "The enterprise-commerce demo storefront: a kayak hero, category menu and search.",
				kind: "desktop",
			},
		],
	},
	{
		kind: "project",
		slug: "listedai",
		group: "startup",
		label: "Startup, exited",
		title: "ListedAI",
		summary:
			"A directory of AI tools you can search and filter by category, cost and features. I co-founded it, built it and exited.",
		period: "2023 – 2024",
		tone: "paper",
		facts: [{ term: "Listings", detail: "5,618 in 158 categories (as the site showed in December 2026)" }],
		context: [
			"ListedAI is a directory of AI tools: each tool gets a card with a screenshot, sorted into categories and subcategories, with new listings added daily.",
		],
		owned: ["The whole customer-facing platform, as co-founder."],
		built: [
			"Category and subcategory pages with tool counts, search and sorting, on the then-new Next.js App Router.",
			"Filters for cost (free, freemium, free trial, paid) and features such as an API, a browser extension or open source.",
			"Favourites, a page of tools added today, and forms to submit or sponsor a tool.",
			"A pipeline that adds tools automatically: scraping, screenshots and AI-written metadata.",
		],
		impact: ["The directory grew past 4,000 tools before I exited."],
		stack: ["Next.js (App Router)", "Vercel", "Algolia", "AI SDK", "NextAuth", "Cloudinary", "Vercel Postgres"],
		links: [{ label: "listedai.co", href: "https://www.listedai.co/" }],
		shots: [
			{
				src: listedDesktop,
				alt: "ListedAI home page on desktop: the category sidebar, filters and a grid of AI tool cards.",
				kind: "desktop",
			},
			{
				src: listedDetail,
				alt: "ListedAI image and design category page with subcategory cards and their tool counts.",
				kind: "desktop",
			},
			{ src: listedMobile, alt: "ListedAI home page on a phone.", kind: "mobile" },
		],
	},
	{
		kind: "project",
		slug: "smaki-azji",
		group: "side",
		label: "Side project",
		title: "Smaki Azji",
		summary: "The website for a Thai and Vietnamese restaurant in Poland.",
		period: null,
		tone: "field",
		facts: [
			{ term: "Site", detail: "smakiazjisiemianowice.pl" },
			{ term: "Language", detail: "Polish" },
		],
		context: [
			"Smaki Azji is a Thai and Vietnamese restaurant in Poland, open every day for eating in and takeaway.",
			"The site is where people read the menu, find the restaurant and order takeaway.",
		],
		owned: ["The whole site, end to end: design and build."],
		built: [
			"A home page with a background video and sliders of recommended dishes and categories.",
			"A menu in 19 categories, a page for every category and a page for every dish, with its description, price and similar dishes.",
			"Takeaway ordering through an embedded Pyszne.pl widget, with an order bar at the top of every page.",
			"A contact page with a map, opening hours, phone and email, and answers to common questions.",
		],
		impact: null,
		stack: ["Next.js (App Router)", "Vercel", "Vercel Blob"],
		links: [{ label: "smakiazjisiemianowice.pl", href: "https://smakiazjisiemianowice.pl/" }],
		shots: [
			{
				src: smakiDesktop,
				alt: "Smaki Azji home page on desktop: noodles lifted from a flaming wok behind the restaurant’s name, under an orange order bar.",
				kind: "desktop",
			},
			{
				src: smakiDetail,
				alt: "Smaki Azji menu page with the Pyszne.pl ordering box and cards for new dishes.",
				kind: "desktop",
			},
			{ src: smakiMobile, alt: "Smaki Azji home page on a phone.", kind: "mobile" },
		],
	},
	{
		kind: "project",
		slug: "land-visualizer",
		group: "side",
		label: "Side project",
		title: "land-visualizer",
		summary: "A garden planner for a plot of land, drawn to scale.",
		period: null,
		tone: "night",
		facts: [{ term: "Language", detail: "Polish" }],
		context: [
			"A planner for a plot of land: set its width and length in metres, add a house, a terrace, beds or trees, and drag them into place with a mouse or a finger. Each element is drawn as a plan symbol, at scale.",
			"I first built it in 2024 and redesigned it in December 2026 to look like a garden plan.",
		],
		owned: ["Everything: the idea, the design and the code."],
		built: [
			"A plot drawn to scale, with edge guides, a scale bar and a warning when the house stands closer than 4 m to a boundary.",
			"22 kinds of element in four groups, each drawn as a plan symbol, dragged and resized with Pointer Events and snapped to 0.5 m.",
			"A breakdown of the plot by use, with its share of biologically active surface.",
			"Undo and redo for every change, several saved layouts and share links. On a phone the panels sit in a sheet under the plot.",
			"Four ready-made plans to start from, each with a drawn preview, which open as a new layout.",
		],
		impact: null,
		stack: ["Next.js 16", "React 19", "Tailwind CSS 4"],
		links: [
			{ label: "land-visualizer.vercel.app", href: "https://land-visualizer.vercel.app" },
			{ label: "Source on GitHub", href: "https://github.com/ddaoxuan/land-visualizer" },
		],
		shots: [
			{
				src: landShot,
				alt: "land-visualizer: a 40 by 60 metre plot drawn to scale with a house, terrace, garage, driveway, pond, vegetable beds, greenhouse and orchard, labelled with their sizes, beside a dark green panel of saved layouts and plot settings.",
				kind: "desktop",
			},
			{
				src: landDetail,
				alt: "land-visualizer’s ready-made plans: a family garden, a small town plot, an allotment and a rural homestead, each with a drawn preview.",
				kind: "desktop",
			},
			{
				src: landMobile,
				alt: "land-visualizer on a phone: the plot with its labelled elements, over a sheet listing each element and its area.",
				kind: "mobile",
			},
		],
	},
	{
		kind: "project",
		slug: "places-visited",
		group: "side",
		label: "Side project",
		title: "places-visited",
		summary: "A globe of visited countries, pinned and counted.",
		period: null,
		tone: "paper",
		facts: [],
		context: [
			"A globe drawn in dots, with a pin and a count of places on each visited country. You drag it to turn it, or pick a country from the list to turn the globe to it.",
		],
		owned: ["Everything: the idea, the design and the code."],
		built: [
			"A 3D globe whose land is drawn in dots, generated once from Natural Earth map data.",
			"Pins grouped by country, each labelled with its number of places.",
			"A country list that turns the globe to the country you pick. On a phone the list sits in a sheet under the globe.",
		],
		impact: null,
		stack: ["Next.js 16", "React 19", "React Three Fiber", "three.js", "Tailwind CSS 4"],
		links: [
			{ label: "places-visited-olive.vercel.app", href: "https://places-visited-olive.vercel.app" },
			{ label: "Source on GitHub", href: "https://github.com/ddaoxuan/places-visited" },
		],
		shots: [
			{
				src: placesShot,
				alt: "places-visited: a dotted globe turned to Europe with pins on the United Kingdom, Poland, the Czech Republic, Spain, Greece and Turkey, beside a list of seven countries and 24 places.",
				kind: "desktop",
			},
			{
				src: placesMobile,
				alt: "places-visited on a phone: the dotted globe under the title, with the countries in a sheet at the bottom.",
				kind: "mobile",
			},
		],
	},
];

export const OPEN_SOURCE = PROJECTS.filter((entry) => entry.group === "open-source");
export const STARTUPS = PROJECTS.filter((entry) => entry.group === "startup");
export const SIDE_PROJECTS = PROJECTS.filter((entry) => entry.group === "side");

function projectBySlug(slug: string) {
	return PROJECTS.find((entry) => entry.slug === slug);
}

/** The projects the home page's Things I've built shows, in order, for the page and its Markdown twin. land-visualizer and places-visited stay on /projects. */
export const HOME_BUILT = ["enterprise-commerce", "listedai", "smaki-azji"].map((slug) => {
	const project = projectBySlug(slug);
	if (!project) throw new Error(`No project ${slug}`);
	return project;
});
