import { DEFAULT_PALETTE, type Palette, resolvePalette } from "../palettes";

export const BASE = "/prototypes/showcase";
export const SITE_URL = "https://www.daoxuan.dev";

export type SearchParams = Promise<{
	palette?: string | string[];
	pillars?: string | string[];
	hero?: string | string[];
	frame?: string | string[];
}>;

export async function paletteFrom(searchParams: SearchParams): Promise<Palette> {
	return resolvePalette((await searchParams).palette);
}

/** A showcase path that keeps the current palette, e.g. href("moss", "/dump#latest"). */
export function href(palette: Palette, path = ""): string {
	const [pathname, hash] = path.split("#");
	const query = palette === DEFAULT_PALETTE ? "" : `?palette=${palette}`;
	return `${BASE}${pathname}${query}${hash ? `#${hash}` : ""}`;
}

export function absolute(path: string): string {
	return `${SITE_URL}${BASE}${path}`;
}
