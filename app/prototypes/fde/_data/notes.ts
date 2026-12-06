// Placeholder field notes. Customers are anonymised and the details are sample text.

export type FieldNote = {
	id: string;
	title: string;
	date: string;
	context: string;
	lesson: string;
	tags: string[];
};

export const notes: FieldNote[] = [
	{
		id: "FN-012",
		title: "Ask who owns the CDN before you touch caching",
		date: "2026-11-28",
		context: "Fashion retailer, EU",
		lesson:
			"Two teams set cache headers on the same paths. We fixed nothing until both were in the room. Map ownership first, then headers.",
		tags: ["caching", "people"],
	},
	{
		id: "FN-011",
		title: "Preview deployments sell the migration",
		date: "2026-11-14",
		context: "Grocery delivery, UK",
		lesson:
			"The merchandising team did not care about build times. They cared that every pull request gave them a link to click. That link won the budget.",
		tags: ["workflow"],
	},
	{
		id: "FN-010",
		title: "Measure the slowest page, not the home page",
		date: "2026-10-22",
		context: "Electronics marketplace",
		lesson:
			"The home page was fast because everyone watched it. Search results with six filters applied took 4s. Start with real-user data sorted by p75.",
		tags: ["performance"],
	},
	{
		id: "FN-009",
		title: "Feature flags beat long-lived branches",
		date: "2026-10-03",
		context: "Travel booking platform",
		lesson:
			"A three-month redesign branch could not merge. Shipping it dark behind a flag, one route at a time, took two weeks.",
		tags: ["delivery"],
	},
	{
		id: "FN-008",
		title: "Write the runbook during the incident",
		date: "2026-09-19",
		context: "Subscription box, US",
		lesson:
			"We fixed an ISR storm at 2am and forgot half the steps by 9am. Now someone types the steps into a doc while the fix happens.",
		tags: ["incidents"],
	},
	{
		id: "FN-007",
		title: "Small PRs travel further",
		date: "2026-08-30",
		context: "Beauty brand, global",
		lesson:
			"My 40-file PR sat for a week. Splitting it into five changes that each made one page faster got all five merged in two days.",
		tags: ["delivery", "people"],
	},
];
