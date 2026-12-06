import { ogSize, renderOgImage } from "../_components/og";
import { profile } from "../_data/profile";

export const alt = `Writing by ${profile.name}`;
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
	return renderOgImage({ eyebrow: "Writing", title: "Notes on making Next.js commerce sites fast." });
}
