import { ogSize, renderOgImage } from "./_components/og";
import { profile } from "./_data/profile";

export const alt = `${profile.name}, ${profile.role} at ${profile.employer.name}`;
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
	return renderOgImage({ kicker: profile.location.city, title: profile.name, slug: "home" });
}
