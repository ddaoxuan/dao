import type { Palette } from "../palettes";
import { StatusSection } from "./v3-status";

/** The window name for a route below BASE: "" is home, "/projects/vercel" is projects/vercel. */
function windowName(path: string) {
	const trimmed = path.replace(/^\/+|\/+$/g, "");
	return trimmed ? `~/${trimmed}` : "~";
}

/**
 * Frame 3 extras: a tmux-like status bar fixed to the bottom on desktop (hidden on narrow screens by frame-3.css).
 * Every field is real state: the palette, the page, the section in view, the city. It only repeats what the page
 * already says, so it is hidden from assistive tech.
 */
export function FrameV3({ palette, path }: { palette: Palette; path: string }) {
	return (
		<div className="t-status" aria-hidden="true">
			<span className="t-status__window" data-text={`0:${windowName(path)}*`} />
			<StatusSection />
			<span className="t-status__right">
				<b data-text={palette} />
				<b data-text="London" />
			</span>
		</div>
	);
}
