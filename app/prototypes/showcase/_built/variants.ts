/** The layouts of "Things I’ve built" to choose from with ?built=. */
export const BUILT_VARIANTS = [
	{ id: "1", name: "dots" },
	{ id: "2", name: "miniatures" },
	{ id: "3", name: "depth" },
	{ id: "4", name: "sentence" },
	{ id: "5", name: "slices" },
] as const;
export type BuiltVariant = (typeof BUILT_VARIANTS)[number]["id"];

export const DEFAULT_BUILT: BuiltVariant = "1";

export function resolveBuilt(value: string | string[] | undefined): BuiltVariant {
	const v = Array.isArray(value) ? value[0] : value;
	return BUILT_VARIANTS.find(({ id }) => id === v)?.id ?? DEFAULT_BUILT;
}

/** The query fragment that keeps a layout choice; empty for the default. */
export function builtKeep(variant: BuiltVariant): string {
	return variant === DEFAULT_BUILT ? "" : `&built=${variant}`;
}
