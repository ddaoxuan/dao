import { ogSize, renderOgImage } from "../_components/og";
import { profile } from "../_data/profile";

export const alt = `About ${profile.name}`;
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
	return renderOgImage({
		kicker: "About",
		title: "Next.js performance, storefronts and Vercel",
	});
}
