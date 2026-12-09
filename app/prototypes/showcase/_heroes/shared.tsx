import Image from "next/image";

import { TopBar } from "../_components/shell";
import { SocialRow } from "../_components/social-row";
import { PROFILE } from "../_data/profile";
import portrait from "../_images/portrait.jpg";
import type { Palette } from "../palettes";

export { portrait };

/** The hero's single h1. Every hero variant renders it as real text, before any canvas. */
export function HeroName({ className = "" }: { className?: string }) {
	return (
		<h1 className={`hero__name ${className}`}>
			<span className="hero__line hero__line--1">
				<span>Dawid</span>
			</span>{" "}
			<span className="hero__line hero__line--2">
				<span>Dao Xuan</span>
			</span>
		</h1>
	);
}

/** Tagline, the role line and the social row. */
export function HeroFoot({ className = "" }: { className?: string }) {
	return (
		<div className={`hero__foot ${className}`}>
			<p className="hero__lead">
				<strong className="hero__tagline">{PROFILE.tagline}</strong>
				<span className="hero__role">{PROFILE.lead}</span>
			</p>
			<SocialRow className="hero__social" />
		</div>
	);
}

export function HeroPortrait({ className = "" }: { className?: string }) {
	return (
		<figure className={`hero__portrait ${className}`}>
			<Image
				src={portrait}
				alt="Dawid Dao Xuan in a black roll-neck, in profile, in front of a green wall."
				priority
				sizes="(max-width: 40rem) 62vw, 420px"
			/>
		</figure>
	);
}

export function HeroNav({ palette }: { palette: Palette }) {
	return <TopBar palette={palette} current="home" />;
}
