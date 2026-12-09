import type { Palette } from "../palettes";

/**
 * Frame 6 extras: none. The dot-matrix system (pixel brackets, dotted rules, LED indices, dithered band edges)
 * is pure CSS in frame-6.css, drawn on the page's own elements, so it needs no extra markup or script.
 */
export function FrameV6({ palette, path }: { palette: Palette; path: string }) {
	void palette;
	void path;
	return null;
}
