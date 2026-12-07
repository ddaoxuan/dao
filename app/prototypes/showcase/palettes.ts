/** Colour palettes for the showcase. Each name maps to a token block in showcase.css. */
export const PALETTES = ["ink", "moss", "sand", "graphite", "clay"] as const;
export type Palette = (typeof PALETTES)[number];
export const DEFAULT_PALETTE: Palette = "ink";

export function resolvePalette(value: string | string[] | undefined): Palette {
	const name = Array.isArray(value) ? value[0] : value;
	return (PALETTES as readonly string[]).includes(name ?? "") ? (name as Palette) : DEFAULT_PALETTE;
}
