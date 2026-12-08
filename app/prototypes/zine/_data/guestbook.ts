// Sample guestbook entries for the zine prototype. Nobody wrote these.

export type GuestbookEntry = {
	name: string;
	message: string;
	date: string;
};

export const guestbookEntries: GuestbookEntry[] = [
	{
		name: "Maja",
		message: "The stickers sold me. Also, that cache tags post saved our Black Friday.",
		date: "2 Dec 2026",
	},
	{
		name: "Tom from Leeds",
		message: "Came for the PPR write-up, stayed for the marquee.",
		date: "27 Nov 2026",
	},
	{
		name: "Priya",
		message: "Hi Dawid! Thanks for the help with our middleware last month.",
		date: "19 Nov 2026",
	},
];
