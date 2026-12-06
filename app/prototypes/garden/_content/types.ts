export type Stage = "seedling" | "budding" | "evergreen";

/**
 * Inline text in any block or footnote may use:
 *   [[slug]] or [[slug|label]]  wiki-link to any entry (essay or note)
 *   [^2]                        reference to the entry's second footnote
 *   *words*                     emphasis
 *   `code`                      inline code
 */
export type InlineText = string;

export type Block =
	| { type: "paragraph"; text: InlineText }
	| { type: "heading"; text: string }
	| { type: "code"; language: string; code: string }
	| { type: "quote"; text: InlineText; cite?: string }
	| { type: "list"; items: InlineText[] }
	/** Sits beside the paragraph that follows it on wide screens, inline on narrow ones. */
	| { type: "margin"; text: InlineText };

export type Entry = {
	kind: "essay" | "note";
	/** Essays and notes share one slug namespace, so a wiki-link needs no kind. */
	slug: string;
	title: string;
	summary: string;
	stage: Stage;
	/** ISO dates, YYYY-MM-DD. */
	planted: string;
	tended: string;
	body: Block[];
	/** Footnote n is footnotes[n - 1], referenced from the body as [^n]. */
	footnotes: InlineText[];
};

export type Book = {
	title: string;
	author: string;
	status: "reading" | "read" | "revisiting";
	takeaway: string[];
};
