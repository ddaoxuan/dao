import { ogSize, renderOgImage } from "../_components/og";
import { profile } from "../_data/profile";

export const alt = `About ${profile.name}`;
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
	return renderOgImage({ kicker: "About", title: "5+ years building e-commerce storefronts with Next.js", slug: "about" });
}
