import type { Palette } from "../palettes";
import { PillarsCurrent } from "./current";
import { PillarsV1 } from "./v1";
import { PillarsV2 } from "./v2";
import { PillarsV3 } from "./v3";
import { PillarsV4 } from "./v4";
import { PillarsV5 } from "./v5";

export const PILLAR_VARIANTS = ["1", "2", "3", "4", "5"] as const;
export type PillarVariant = "current" | (typeof PILLAR_VARIANTS)[number];

/** `?pillars=1..5` picks a variant of the home pillars section; anything else is the current one. */
export function resolvePillars(value: string | string[] | undefined): PillarVariant {
	const v = Array.isArray(value) ? value[0] : value;
	return (PILLAR_VARIANTS as readonly string[]).includes(v ?? "") ? (v as PillarVariant) : "current";
}

export function Pillars({ variant, palette }: { variant: PillarVariant; palette: Palette }) {
	switch (variant) {
		case "1":
			return <PillarsV1 palette={palette} />;
		case "2":
			return <PillarsV2 palette={palette} />;
		case "3":
			return <PillarsV3 palette={palette} />;
		case "4":
			return <PillarsV4 palette={palette} />;
		case "5":
			return <PillarsV5 palette={palette} />;
		default:
			return <PillarsCurrent palette={palette} />;
	}
}
