import { ogCard, OG_SIZE } from "./og";

export const alt = "Writing by Dawid Daoxuan";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function OpengraphImage() {
	return ogCard("Writing", "Dawid Daoxuan, Forward Deployed Engineer at Vercel");
}
