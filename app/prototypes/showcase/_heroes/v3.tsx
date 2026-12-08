import type { Palette } from "../palettes";
import { HeroFoot, HeroName, HeroNav } from "./shared";
import { ParticleMorph } from "./v3-particles";
import "./hero-v3.css";

/**
 * Hero variant 3 (the default): a stippled portrait that becomes a storefront bag and
 * then an agent graph as you scroll. The header is a tall track; its inner screen sticks,
 * so the shapes play out while the name stays put.
 */
export function HeroV3({ palette }: { palette: Palette }) {
	return (
		<header className="hero hero--v3" id="top">
			<div className="hero3__pin">
				<HeroNav palette={palette} />
				<div className="container hero3__stage">
					<div className="hero3__text">
						<HeroName />
						<HeroFoot />
					</div>
					<ParticleMorph />
				</div>
			</div>
		</header>
	);
}
