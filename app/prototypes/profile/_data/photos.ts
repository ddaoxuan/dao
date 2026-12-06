import type { StaticImageData } from "next/image";

import kingsCross from "../_images/london-kings-cross.jpg";

/**
 * Photo slots the owner fills later. To fill one: add the file under
 * app/prototypes/profile/_images/, import it here and set `src`.
 * Until then the slot shows its generated stand-in, quietly captioned.
 */
export type PhotoSlot = {
	id: "london" | "desk" | "talk";
	caption: string;
	alt: string;
	/** What belongs here, for the PR and the handoff. */
	wanted: string;
	aspect: "4 / 3" | "3 / 2" | "16 / 9";
	src: StaticImageData | null;
	/** A licensed library photo shown until the owner's own lands; credited in the footer. */
	standin?: { src: StaticImageData; alt: string; credit: string; creditUrl: string; licence: string };
};

export const photos: Record<PhotoSlot["id"], PhotoSlot> = {
	london: {
		id: "london",
		caption: "London",
		alt: "London",
		wanted: "_images/london.jpg, 1600×1200 (4:3): a street or skyline photo of London",
		aspect: "4 / 3",
		src: null,
		standin: {
			src: kingsCross,
			alt: "The lit pedestrian tunnel at King's Cross, London",
			credit: "Colin",
			creditUrl: "https://commons.wikimedia.org/wiki/File:Kings_Cross_Subway_Tunnel_%22Pipette%22.jpg",
			licence: "CC BY-SA 4.0",
		},
	},
	desk: {
		id: "desk",
		caption: "Desk",
		alt: "Desk setup",
		wanted: "_images/desk.jpg, 1600×1200 (4:3): the desk or setup",
		aspect: "4 / 3",
		src: null,
	},
	talk: {
		id: "talk",
		caption: "Talk",
		alt: "Speaking at a talk",
		wanted: "_images/talk.jpg, 1920×1080 (16:9): a talk or meetup photo",
		aspect: "16 / 9",
		src: null,
	},
};

/** Every library stand-in on the site, for the footer credit line. */
export const credits = Object.values(photos).flatMap((p) => (p.standin && !p.src ? [p.standin] : []));
