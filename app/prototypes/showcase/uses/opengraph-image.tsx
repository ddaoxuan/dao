import { ogCard, OG_SIZE } from "../blog/og";

export const alt = "What Dawid Daoxuan uses: desk, editor and tools";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function OpengraphImage() {
	return ogCard("Uses", "The desk, editor and tools of Dawid Daoxuan");
}
