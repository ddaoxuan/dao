import { ogSize, renderOgImage } from "../_components/og";
import { profile } from "../_data/profile";

export const alt = `About ${profile.name}`;
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
	return renderOgImage({
		eyebrow: "About",
		title: "Next.js performance, commerce storefronts and the Vercel platform.",
	});
}
