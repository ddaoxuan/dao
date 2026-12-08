import type { View } from "../_lib/site";
import { PillarsCurrent } from "./current";
import { Focus } from "./focus";
import { PillarsV1 } from "./v1";
import { PillarsV2 } from "./v2";
import { PillarsV3 } from "./v3";
import { PillarsV4 } from "./v4";
import { PillarsV5 } from "./v5";

export const PILLAR_VARIANTS = ["1", "2", "3", "4", "5"] as const;
export type PillarVariant = "default" | "current" | (typeof PILLAR_VARIANTS)[number];

/**
 * `?pillars=1..5` picks a variant of the home pillars section, and `?pillars=0` the earlier
 * two-column pillars. No param, or anything else, is the default: commerce then agents, with the
 * hero's dots following beside them.
 */
export function resolvePillars(value: string | string[] | undefined): PillarVariant {
	const v = Array.isArray(value) ? value[0] : value;
	if (v === "0") return "current";
	return (PILLAR_VARIANTS as readonly string[]).includes(v ?? "") ? (v as PillarVariant) : "default";
}

/** The query fragment that keeps a pillars choice across links; empty for the default. */
export function pillarsKeep(variant: PillarVariant): string {
	if (variant === "default") return "";
	return `&pillars=${variant === "current" ? "0" : variant}`;
}

export function Pillars({ variant, view }: { variant: PillarVariant; view: View }) {
	switch (variant) {
		case "1":
			return <PillarsV1 view={view} />;
		case "2":
			return <PillarsV2 view={view} />;
		case "3":
			return <PillarsV3 view={view} />;
		case "4":
			return <PillarsV4 view={view} />;
		case "5":
			return <PillarsV5 view={view} />;
		case "current":
			return <PillarsCurrent view={view} />;
		default:
			return <Focus view={view} />;
	}
}
