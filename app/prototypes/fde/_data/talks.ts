// Placeholder talks and workshops for the prototype.

export type Talk = {
	id: string;
	kind: "talk" | "workshop";
	title: string;
	event: string;
	city: string;
	date: string;
	status: "upcoming" | "past";
	abstract: string;
	duration: string;
};

export const talks: Talk[] = [
	{
		id: "t-04",
		kind: "workshop",
		title: "Ship a faster storefront in an afternoon",
		event: "Commerce Engineering Meetup",
		city: "London",
		date: "2027-02-12",
		status: "upcoming",
		abstract:
			"Hands-on: take a slow product listing page, find the three worst bottlenecks with field data, and fix them with caching, streaming and transitions.",
		duration: "3h",
	},
	{
		id: "t-03",
		kind: "talk",
		title: "Cache tags in the real world",
		event: "Frontend Night",
		city: "Manchester",
		date: "2027-01-22",
		status: "upcoming",
		abstract:
			"What happens when 40,000 products, three teams and one pricing webhook meet the Next.js cache. Naming, ownership and the numbers before and after.",
		duration: "25m",
	},
	{
		id: "t-02",
		kind: "talk",
		title: "What I learned reading 30 codebases in a year",
		event: "Dev Social",
		city: "London",
		date: "2026-10-08",
		status: "past",
		abstract:
			"Patterns that show up in every e-commerce codebase, the ones that age well and the ones that page you at 2am.",
		duration: "20m",
	},
	{
		id: "t-01",
		kind: "workshop",
		title: "Core Web Vitals for product teams",
		event: "Internal enablement session",
		city: "Remote",
		date: "2026-07-15",
		status: "past",
		abstract:
			"A workshop for product managers and designers: what LCP, INP and CLS mean for conversion, and how to read the field data yourself.",
		duration: "90m",
	},
];

// ISO dates (YYYY-MM-DD) sort correctly as strings.
const byDateAsc = (a: Talk, b: Talk) => a.date.localeCompare(b.date);

/** Upcoming events, earliest first. */
export const upcomingTalks = talks.filter((t) => t.status === "upcoming").sort(byDateAsc);

/** Past events, newest first. */
export const pastTalks = talks
	.filter((t) => t.status === "past")
	.sort((a, b) => byDateAsc(b, a));
