import type { Palette } from "../palettes";
import { HeroFoot, HeroName, HeroNav, portrait } from "./shared";
import { DitherPortrait } from "./v4-dither";
import "./hero-v4.css";

/** Hero variant 4: the portrait as a 1-bit ordered dither; the pointer shows the photo underneath. */
export function HeroV4({ palette }: { palette: Palette }) {
	return (
		<header className="hero hero--v4" id="top">
			<HeroNav palette={palette} />
			<div className="container hero__stage">
				<div className="hero4__frame">
					<DitherPortrait src={portrait.src} />
					<p className="hero4__caption" aria-hidden="true">
						ordered dither, bayer 8×8, 1-bit
					</p>
				</div>
				<HeroName />
				<HeroFoot />
			</div>
		</header>
	);
}
