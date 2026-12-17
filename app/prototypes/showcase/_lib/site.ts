import { DEFAULT_PALETTE, type Palette, resolvePalette } from "../palettes";

export const BASE = "/prototypes/showcase";
export const SITE_URL = "https://www.daoxuan.dev";

export type SearchParams = Promise<{
	palette?: string | string[];
	built?: string | string[];
}>;

/** What every internal link carries along: the palette. */
export type View = { palette: Palette };

export async function paletteFrom(searchParams: SearchParams): Promise<Palette> {
	return resolvePalette((await searchParams).palette);
}

export async function viewFrom(searchParams: SearchParams): Promise<View> {
	return { palette: await paletteFrom(searchParams) };
}

/** The query that keeps a view, e.g. "?palette=moss", or "" for the default. */
export function viewQuery(view: View | Palette): string {
	const palette = typeof view === "string" ? view : view.palette;
	return palette === DEFAULT_PALETTE ? "" : `?palette=${palette}`;
}

/**
 * A showcase path that keeps the current view, e.g. href(view, "/dump#latest").
 * A bare palette still works for callers that only know the palette.
 */
export function href(view: View | Palette, path = ""): string {
	const [pathname, hash] = path.split("#");
	return `${BASE}${pathname}${viewQuery(view)}${hash ? `#${hash}` : ""}`;
}

export function absolute(path: string): string {
	return `${SITE_URL}${BASE}${path}`;
}
