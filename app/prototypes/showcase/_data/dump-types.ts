export type Block =
	| { type: "p"; text: string }
	| { type: "h2"; text: string; id: string }
	| { type: "h3"; text: string; id: string }
	| { type: "ul"; items: string[] }
	| { type: "ol"; items: string[] }
	| { type: "code"; lang: string; filename?: string; code: string }
	| { type: "quote"; text: string };

export type DumpKind = "note" | "til" | "link" | "snippet";

/**
 * One entry in the dump feed. Short entries read in full inline in the feed;
 * `permalink: true` entries are longer and get their own page at /dump/[slug].
 */
export type DumpEntry = {
	slug: string;
	/** ISO date, YYYY-MM-DD. */
	date: string;
	kind: DumpKind;
	title: string;
	/** One line for the feed and metadata. Required when `permalink` is true. */
	summary?: string;
	/** For `link` entries: the thing linked to. */
	link?: { href: string; label: string };
	tags: string[];
	permalink: boolean;
	body: Block[];
	/** A real piece published elsewhere: the entry links out and has no page here. Everything else is a sample. */
	external?: { href: string; site: string; series?: string };
};
