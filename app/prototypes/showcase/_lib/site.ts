import { DEFAULT_PALETTE, type Palette, resolvePalette } from "../palettes";

export const BASE = "/prototypes/showcase";
export const SITE_URL = "https://www.daoxuan.dev";

export type SearchParams = Promise<{
	palette?: string | string[];
	hero?: string | string[];
	frame?: string | string[];
	built?: string | string[];
}>;

export const FRAME_VARIANTS = ["1", "2", "3", "4", "5", "6"] as const;
/** A site-wide frame system, `?frame=1..6`, or null for none (`?frame=0`). */
export type Frame = (typeof FRAME_VARIANTS)[number] | null;
/** The frame a bare URL gets: the terminal pager. */
export const DEFAULT_FRAME: Frame = "3";

/** What every internal link carries along: the palette and the frame system. */
export type View = { palette: Palette; frame: Frame };

export async function paletteFrom(searchParams: SearchParams): Promise<Palette> {
	return resolvePalette((await searchParams).palette);
}

/** `?frame=1..6` picks a site-wide frame system and `?frame=0` turns it off. Anything else is the default (3). */
export function resolveFrame(value: string | string[] | undefined): Frame {
	const v = Array.isArray(value) ? value[0] : value;
	if (v === "0") return null;
	return (FRAME_VARIANTS as readonly string[]).includes(v ?? "") ? (v as Frame) : DEFAULT_FRAME;
}

/** The query fragment that keeps a frame choice, e.g. "frame=0", or "" for the default. */
export function frameParam(frame: Frame): string {
	if (frame === DEFAULT_FRAME) return "";
	return `frame=${frame ?? "0"}`;
}

export async function frameFrom(searchParams: SearchParams): Promise<Frame> {
	return resolveFrame((await searchParams).frame);
}

/** Palette and frame together, read once per page. */
export async function viewFrom(searchParams: SearchParams): Promise<View> {
	return { palette: await paletteFrom(searchParams), frame: await frameFrom(searchParams) };
}

/** The query that keeps a view, e.g. "?palette=moss&frame=1", or "" for the defaults. */
export function viewQuery(view: View | Palette): string {
	const { palette, frame } = typeof view === "string" ? { palette: view, frame: DEFAULT_FRAME } : view;
	const parts = [palette === DEFAULT_PALETTE ? "" : `palette=${palette}`, frameParam(frame)].filter(Boolean);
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
