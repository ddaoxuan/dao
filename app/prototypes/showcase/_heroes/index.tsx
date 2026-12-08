import type { Palette } from "../palettes";
import { HeroCurrent } from "./current";
import { HeroV1 } from "./v1";
import { HeroV2 } from "./v2";
import { HeroV3 } from "./v3";
import { HeroV4 } from "./v4";
import { HeroV5 } from "./v5";

export const HERO_VARIANTS = ["1", "2", "3", "4", "5"] as const;
export type HeroVariant = "current" | (typeof HERO_VARIANTS)[number];

/** The hero a bare URL gets: the stippled portrait that morphs on scroll. */
export const DEFAULT_HERO: HeroVariant = "3";

/**
 * `?hero=1..5` picks a hero variant; `?hero=0` or `?hero=current` is the earlier portrait hero.
 * No param, or anything else, is the default (3).
 */
export function resolveHero(value: string | string[] | undefined): HeroVariant {
	const v = Array.isArray(value) ? value[0] : value;
	if (v === "0" || v === "current") return "current";
	return (HERO_VARIANTS as readonly string[]).includes(v ?? "") ? (v as HeroVariant) : DEFAULT_HERO;
}

/** The query fragment that keeps a hero choice across links; empty for the default. */
export function heroKeep(variant: HeroVariant): string {
	if (variant === DEFAULT_HERO) return "";
	return `&hero=${variant === "current" ? "0" : variant}`;
}

export function Hero({ variant, palette }: { variant: HeroVariant; palette: Palette }) {
	switch (variant) {
		case "1":
			return <HeroV1 palette={palette} />;
		case "2":
			return <HeroV2 palette={palette} />;
		case "3":
			return <HeroV3 palette={palette} />;
		case "4":
			return <HeroV4 palette={palette} />;
		case "5":
			return <HeroV5 palette={palette} />;
		default:
			return <HeroCurrent palette={palette} />;
	}
}
