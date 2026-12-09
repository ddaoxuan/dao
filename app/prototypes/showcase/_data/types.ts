import type { StaticImageData } from "next/image";

export type Shot = { src: StaticImageData; alt: string; kind: "desktop" | "mobile" };
export type LinkOut = { label: string; href: string };
export type Fact = { term: string; detail: string };

/** A case study: a role at a company (work) or something he built (project). `null` means "to come". */
export type CaseStudy = {
	slug: string;
	title: string;
	owner?: string;
	summary: string;
	period: string | null;
	facts: Fact[];
	context: string[] | null;
	owned: string[] | null;
	built: string[] | null;
	impact: string[] | null;
	stack: string[] | null;
	links: LinkOut[];
	shots: Shot[];
};

export type Publication = { title: string; href: string; site: string; series?: string; date: string };

export type WorkEntry = CaseStudy & {
	kind: "work";
	role: string | null;
	company: string | null;
	current: boolean;
	/** Real pieces published from this role, linked out. */
	published?: Publication[];
};
export type ProjectEntry = CaseStudy & {
	kind: "project";
	tone: "paper" | "field" | "night";
	/** Open source and the startup are featured; everything else reads as a side project. */
	group: "open-source" | "startup" | "side";
	/** What it is, for the page meta: "Open source", "Startup, exited", "Side project". */
	label: string;
	/** The repo's GitHub star count, shown as the star badge. The only metric a card carries. */
	stars?: { count: number; repo: string; href: string };
};
