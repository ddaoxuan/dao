import type { StaticImageData } from "next/image";

export type Shot = { src: StaticImageData; alt: string; kind: "desktop" | "mobile" };
type LinkOut = { label: string; href: string };
type Fact = { term: string; detail: string };

/** A case study: a role at a company (work) or something he built (project). `null` means nothing to say yet: the page leaves that section out. */
type CaseStudy = {
	slug: string;
	title: string;
	owner?: string;
	summary: string;
	facts: Fact[];
	context: string[] | null;
	owned: string[] | null;
	built: string[] | null;
	impact: string[] | null;
	stack: string[] | null;
	links: LinkOut[];
	shots: Shot[];
};

type Publication = { title: string; href: string; site: string; series?: string; date: string };

/** One title held at a company, as LinkedIn lists it. Months are "YYYY-MM"; `to` is null while it lasts. */
export type Position = {
	title: string;
	terms: "Full-time" | "Contract" | "Self-employed";
	from: string;
	to: string | null;
};

export type WorkEntry = CaseStudy & {
	kind: "work";
	/** null for self-employed work. */
	company: string | null;
	/** Newest first. The first is the title the page goes by. */
	positions: [Position, ...Position[]];
	/** false: listed with its dates on /projects and /about, with no page of its own. */
	page?: false;
	/** Real pieces published from this role, linked out. */
	published?: Publication[];
};
export type ProjectEntry = CaseStudy & {
	kind: "project";
	tone: "paper" | "field" | "night";
	/** The years he worked on it, e.g. "2024 – 2025", when known. */
	period: string | null;
	/** Open source and the startup are featured; everything else reads as a side project. */
	group: "open-source" | "startup" | "side";
	/** What it is, for the page meta: "Open source", "Startup, exited", "Side project". */
	label: string;
	/** The repo's GitHub star count, shown as the star badge. The only metric a card carries. */
	stars?: { count: number; repo: string; href: string };
};
