import type { Frame } from "../_lib/site";
import type { Palette } from "../palettes";
import { FrameV2 } from "./v2";
import { FrameV3 } from "./v3";
import { FrameV4 } from "./v4";
import { FrameV5 } from "./v5";
import { FrameV6 } from "./v6";

/**
 * Per-frame extra elements the Shell renders after the footer (a status bar, rulers, overlays).
 * Most of each frame system is CSS scoped to `.sc[data-frame="N"]` in `frame-N.css`.
 */
export function FrameExtras({ frame, palette, path }: { frame: Frame; palette: Palette; path: string }) {
	switch (frame) {
		case "2":
			return <FrameV2 palette={palette} path={path} />;
		case "3":
			return <FrameV3 palette={palette} path={path} />;
		case "4":
			return <FrameV4 palette={palette} path={path} />;
		case "5":
			return <FrameV5 palette={palette} path={path} />;
		case "6":
			return <FrameV6 palette={palette} path={path} />;
		default:
			return null;
	}
}
