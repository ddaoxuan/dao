import Image from "next/image";
import type { CSSProperties } from "react";

import enterpriseCommerceIcon from "../_images/marks/enterprise-commerce.png";
import landIcon from "../_images/marks/land-visualizer.png";
import listedIcon from "../_images/marks/listedai.png";
import placesIcon from "../_images/marks/places-visited.png";
import smakiIcon from "../_images/marks/smaki-azji.png";
import virginLogo from "../_images/marks/virgin-experience-days.svg";

/**
 * The small logo or favicon beside a role or project title. Every mark sits in the
 * same fixed slot so titles line up, and is decorative: the name is always next to it.
 * Sources: Vercel's triangle mark; Virgin Experience Days' monochrome site logo;
 * the favicons served by smakiazjisiemianowice.pl, listedai.co and next-enterprise-commerce.vercel.app, and the
 * Apple touch icons of places-visited-olive.vercel.app and land-visualizer.vercel.app. Devzone has no mark here, so it gets a monogram.
 */
export function Mark({ slug, size = "md" }: { slug: string; size?: "sm" | "md" | "lg" }) {
	const className = `mark mark--${size}`;
	switch (slug) {
		case "vercel":
			return (
				<span className={className} aria-hidden="true">
					<svg className="mark__vercel" viewBox="0 0 76 65" focusable="false" aria-hidden="true">
						<path d="M37.5274 0L75.0548 65H0L37.5274 0Z" fill="currentColor" />
					</svg>
				</span>
			);
		case "virgin-experience-days":
			return (
				<span className={className} aria-hidden="true">
					<span
						className="mark__wordmark"
						style={{ "--mark-url": `url(${virginLogo.src})` } as CSSProperties}
					/>
				</span>
			);
		case "smaki-azji":
			return (
				<span className={className} aria-hidden="true">
					<Image className="mark__icon" src={smakiIcon} alt="" sizes="28px" />
				</span>
			);
		case "enterprise-commerce":
			return (
				<span className={className} aria-hidden="true">
					<Image className="mark__icon" src={enterpriseCommerceIcon} alt="" sizes="28px" />
				</span>
			);
		case "listedai":
			return (
				<span className={className} aria-hidden="true">
					<Image className="mark__icon" src={listedIcon} alt="" sizes="28px" />
				</span>
			);
		case "land-visualizer":
			return (
				<span className={className} aria-hidden="true">
					<Image className="mark__icon" src={landIcon} alt="" sizes="28px" />
				</span>
			);
		case "devzone":
			return (
				<span className={className} aria-hidden="true">
					<span className="mark__monogram">DZ</span>
				</span>
			);
		case "places-visited":
			return (
				<span className={className} aria-hidden="true">
					<Image className="mark__icon" src={placesIcon} alt="" sizes="28px" />
				</span>
			);
		default:
			return <span className={className} aria-hidden="true" />;
	}
}
