import type { Palette } from "../palettes";

/**
 * Frame 5 extras (Sheet): none. The sheet, the desk grain, the panels and the notched dividers
 * are all CSS in frame-5.css, so the frame works with scripting off and adds nothing to the DOM.
 */
export function FrameV5({ palette, path }: { palette: Palette; path: string }) {
	void palette;
	void path;
	return null;
}
