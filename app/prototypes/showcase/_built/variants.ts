export const BUILT_VARIANTS = ["1", "2", "3"] as const;
export type BuiltVariant = "0" | (typeof BUILT_VARIANTS)[number];

/** The layout of "Things I’ve built" a bare URL gets. */
export const DEFAULT_BUILT: BuiltVariant = "2";

/** `?built=1..3` picks a layout and `?built=0` is the earlier stack of cards. Anything else is the default. */
export function resolveBuilt(value: string | string[] | undefined): BuiltVariant {
	const v = Array.isArray(value) ? value[0] : value;
	return v === "0" || (BUILT_VARIANTS as readonly string[]).includes(v ?? "") ? (v as BuiltVariant) : DEFAULT_BUILT;
}

/** The query fragment that keeps a layout choice; empty for the default. */
export function builtKeep(variant: BuiltVariant): string {
	return variant === DEFAULT_BUILT ? "" : `&built=${variant}`;
}
