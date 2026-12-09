import type { Palette } from "../palettes";
import { HeroFoot, HeroName, HeroNav } from "./shared";
import { ParticleFace } from "./v3-particles";
import "./hero-v3.css";

/**
 * Hero variant 3 (the default): the name beside a stippled portrait, one screen tall.
 * The dots come back small beside the next two sections, as a bag and an agent graph.
 */
export function HeroV3({ palette }: { palette: Palette }) {
	return (
		<header className="hero hero--v3" id="top">
			<HeroNav palette={palette} />
			<div className="container hero3__stage">
				<div className="hero3__text">
					<HeroName />
					<HeroFoot />
				</div>
				<ParticleFace />
			</div>
		</header>
	);
}
