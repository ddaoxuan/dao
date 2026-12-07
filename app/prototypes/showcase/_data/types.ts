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

export type WorkEntry = CaseStudy & { kind: "work"; role: string | null; company: string | null; current: boolean };
export type ProjectEntry = CaseStudy & { kind: "project"; tone: "paper" | "field" | "night" };
