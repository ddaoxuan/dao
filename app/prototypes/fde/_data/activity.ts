// Placeholder activity, written as deploy-log lines.

export type ActivityStatus = "ready" | "building" | "queued" | "rolled-back";

export type Activity = {
	id: string;
	time: string;
	status: ActivityStatus;
	scope: string;
	message: string;
};

export const activity: Activity[] = [
	{
		id: "a7",
		time: "14:02",
		status: "building",
		scope: "blog",
		message: "draft: cache tags, part two",
	},
	{
		id: "a6",
		time: "11:47",
		status: "ready",
		scope: "customer/retail-eu",
		message: "PLP p75 INP 380ms → 140ms",
	},
	{
		id: "a5",
		time: "09:15",
		status: "ready",
		scope: "talks",
		message: "accepted: Frontend Night, Manchester",
	},
	{
		id: "a4",
		time: "Tue",
		status: "rolled-back",
		scope: "customer/travel",
		message: "middleware rewrite reverted, flag kept",
	},
	{
		id: "a3",
		time: "Mon",
		status: "ready",
		scope: "notes",
		message: "FN-012 published",
	},
	{
		id: "a2",
		time: "Mon",
		status: "queued",
		scope: "workshop",
		message: "storefront workshop repo",
	},
];
