import type { Category } from "./directory";

/** As listed in the sidebar of ListedAI's home page. A tool can sit in more than one category. */
export const LISTINGS = 5618;
export const CATEGORIES: Category[] = [
	{ name: "Audio & Music", count: 382 },
	{ name: "Business", count: 1811 },
	{ name: "Compliance", count: 92 },
	{ name: "Conversational Intelligence", count: 617 },
	{ name: "Software Development & IT", count: 1042 },
	{ name: "Education & Information", count: 591 },
	{ name: "Image & Design", count: 1012 },
	{ name: "Lifestyle & Entertainment", count: 765 },
	{ name: "Machine Learning", count: 566 },
	{ name: "Marketing", count: 851 },
];

/** The category the directory opens on, on the page and in its link preview. */
export const START = "Image & Design";
