import type { Book } from "./types";

// Sample shelf for the prototype. The takeaways are placeholders, not Dawid's reviews.
export const books: readonly Book[] = [
	{
		title: "High Performance Browser Networking",
		author: "Ilya Grigorik",
		status: "revisiting",
		takeaway: [
			"Latency, not bandwidth, is what makes a storefront feel slow.",
			"I reread the TLS and HTTP/2 chapters whenever a customer asks why their first byte is late.",
		],
	},
	{
		title: "Designing Data-Intensive Applications",
		author: "Martin Kleppmann",
		status: "reading",
		takeaway: [
			"Every cache is a replica with opinions about staleness.",
			"Halfway through, and it has already changed how I explain revalidation.",
		],
	},
	{
		title: "The Mom Test",
		author: "Rob Fitzpatrick",
		status: "read",
		takeaway: [
			"Ask about what people did last week, not what they would do.",
			"The shortest book that changed how I run a first customer call.",
		],
	},
	{
		title: "A Philosophy of Software Design",
		author: "John Ousterhout",
		status: "read",
		takeaway: [
			"Deep modules: a small interface over a lot of behaviour.",
			"I think about it every time a component grows its twelfth prop.",
		],
	},
	{
		title: "The Pragmatic Programmer",
		author: "Andrew Hunt and David Thomas",
		status: "revisiting",
		takeaway: ["Tracer bullets: get something thin working end to end, then thicken it.", "Still the advice I give most often."],
	},
	{
		title: "Shape Up",
		author: "Ryan Singer",
		status: "read",
		takeaway: [
			"Fix the time, vary the scope.",
			"Useful when a customer engagement has a hard launch date and a soft feature list.",
		],
	},
];
