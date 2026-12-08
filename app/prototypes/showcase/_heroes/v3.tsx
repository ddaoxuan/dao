import type { Palette } from "../palettes";
import { HeroFoot, HeroName, HeroNav } from "./shared";
import { ParticleMorph } from "./v3-particles";
import "./hero-v3.css";

/** Hero variant 3: dots settle into the Vercel triangle, then become a bag and an agent graph as you scroll. */
export function HeroV3({ palette }: { palette: Palette }) {
	return (
		<header className="hero hero--v3" id="top">
			<HeroNav palette={palette} />
			<div className="hero3__rail">
				<ParticleMorph />
			</div>
			<div className="container hero__stage">
				<HeroName />
				<HeroFoot />
			</div>
		</header>
	);
}
