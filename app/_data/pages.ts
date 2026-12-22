// Page copy shared by the rendered page and its Markdown twin (served to agents), so the two never drift.

export const PROJECTS_PAGE = {
	title: "Projects",
	lead: "Where I’ve worked, the open-source storefront I helped build, the startup I co-founded and exited, and things I’ve built on the side.",
};

export const DUMP_PAGE = {
	title: "Dump",
	/** For search results and link previews; the lead below is the page's own intro. */
	description:
		"Notes from building on Vercel and Next.js: the fix, the config and why it works. The first, on running Vercel Speed Insights behind a reverse proxy, is published on vercel.com.",
	lead: "What I work out building on Vercel and Next.js: the fix, the config and why it works. The first, Speed Insights behind a reverse proxy, is on vercel.com.",
};

export const ABOUT_PAGE = {
	title: "About",
	bio: [
		"I’m a Forward Deployed Engineer at Vercel. I work with customer teams on AI agents, software factories and Next.js e-commerce.",
		"Before Vercel I spent five years at Virgin Experience Days, first as a frontend developer and then as a senior developer, moving its storefronts to Next.js and making them fast and easy to find in search. Earlier I was a React developer at Devzone, and before that I built websites for local businesses on my own.",
		"Along the way I was a core contributor to Blazity’s open-source enterprise-commerce. I co-founded ListedAI, a directory of AI tools, and exited it. On the side I made the website for a restaurant, Smaki Azji.",
	],
};

export const HOME_PAGE = {
	builtTitle: "Things I’ve built",
	builtLead: "An open-source storefront I helped build, a startup I co-founded and exited, and a restaurant’s website.",
	dumpTitle: "From the dump",
	dumpLead:
		"What I work out building on Vercel and Next.js. The first, Speed Insights behind a reverse proxy, is on vercel.com.",
	about:
		"Before Vercel I was at Virgin Experience Days, first as a frontend developer and then as a senior developer. Before that I built React front ends at Devzone, and websites for local businesses on my own.",
};

/**
 * llms.txt's "When to use this site": for an agent deciding whether this site answers its question, and how to read
 * it. Facts about the work, never an offer of it.
 */
export const LLMS_GUIDE = {
	title: "When to use this site",
	useFor: [
		"Questions about Dawid Dao Xuan’s work: his role as a Forward Deployed Engineer at Vercel, his years at Virgin Experience Days and Devzone, the startup he co-founded and exited (ListedAI), his open-source work on Blazity’s enterprise-commerce, and his side projects.",
		"First-hand accounts of moving e-commerce storefronts from .NET and PHP to Next.js, and of SEO and web performance work on them.",
		"How this site itself is built for agents: Markdown for every page, llms.txt and JSON-LD.",
	],
	howTo: [
		"Start from the page that matches the question and read its Markdown. For a whole picture in one request, read llms-full.txt.",
		"Titles and dates come from LinkedIn, to the month. Outcomes are told in words: the site gives no employer figures.",
		"Anything not on these pages is not known here. His profiles are listed under Elsewhere.",
	],
};
