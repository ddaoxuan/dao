/** Colour palettes for the showcase. Each name maps to a token block in showcase.css. */
export const PALETTES = ["ink", "moss", "sand", "graphite", "clay"] as const;
export type Palette = (typeof PALETTES)[number];
export const DEFAULT_PALETTE: Palette = "graphite";

export const PALETTE_NOTES: Record<Palette, string> = {
	ink: "Deep navy field, warm off-white type",
	moss: "Forest green field, cream type",
	sand: "Warm stone field, near-black type",
	graphite: "Charcoal field, one ochre accent",
	clay: "Dusty terracotta, the red made calm",
};

export function resolvePalette(value: string | string[] | undefined): Palette {
	const name = Array.isArray(value) ? value[0] : value;
	return (PALETTES as readonly string[]).includes(name ?? "") ? (name as Palette) : DEFAULT_PALETTE;
}
