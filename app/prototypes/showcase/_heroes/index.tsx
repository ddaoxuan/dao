import type { Palette } from "../palettes";
import { HeroCurrent } from "./current";
import { HeroV1 } from "./v1";
import { HeroV2 } from "./v2";
import { HeroV3 } from "./v3";
import { HeroV4 } from "./v4";
import { HeroV5 } from "./v5";

export const HERO_VARIANTS = ["1", "2", "3", "4", "5"] as const;
export type HeroVariant = "current" | (typeof HERO_VARIANTS)[number];

/** `?hero=1..5` picks a hero background variant; anything else is the current hero. */
export function resolveHero(value: string | string[] | undefined): HeroVariant {
	const v = Array.isArray(value) ? value[0] : value;
	return (HERO_VARIANTS as readonly string[]).includes(v ?? "") ? (v as HeroVariant) : "current";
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
