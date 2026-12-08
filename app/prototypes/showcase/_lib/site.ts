import { DEFAULT_PALETTE, type Palette, resolvePalette } from "../palettes";

export const BASE = "/prototypes/showcase";
export const SITE_URL = "https://www.daoxuan.dev";

export type SearchParams = Promise<{
	palette?: string | string[];
	pillars?: string | string[];
	hero?: string | string[];
	frame?: string | string[];
}>;

/** What every internal link carries along: the palette and whether the frame layer is on. */
export type View = { palette: Palette; frame: boolean };

export async function paletteFrom(searchParams: SearchParams): Promise<Palette> {
	return resolvePalette((await searchParams).palette);
}

/** `?frame=1` turns on the frame layer (rails, boxed nav, section indices). Off by default. */
export function resolveFrame(value: string | string[] | undefined): boolean {
	const v = Array.isArray(value) ? value[0] : value;
	return v === "1";
}

export async function frameFrom(searchParams: SearchParams): Promise<boolean> {
	return resolveFrame((await searchParams).frame);
}

/** Palette and frame together, read once per page. */
export async function viewFrom(searchParams: SearchParams): Promise<View> {
	return { palette: await paletteFrom(searchParams), frame: await frameFrom(searchParams) };
}

/** The query that keeps a view, e.g. "?palette=moss&frame=1", or "" for the defaults. */
export function viewQuery(view: View | Palette): string {
	const { palette, frame } = typeof view === "string" ? { palette: view, frame: false } : view;
	const parts = [palette === DEFAULT_PALETTE ? "" : `palette=${palette}`, frame ? "frame=1" : ""].filter(Boolean);
	return parts.length ? `?${parts.join("&")}` : "";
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
