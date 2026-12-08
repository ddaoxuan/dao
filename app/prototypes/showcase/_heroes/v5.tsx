import type { Palette } from "../palettes";
import { HeroFoot, HeroName, HeroNav } from "./shared";
import { Prism } from "./v5-prism";
import "./hero-v5.css";

/** Hero variant 5: one glass prism turning slowly beside the name, lit from below. */
export function HeroV5({ palette }: { palette: Palette }) {
	return (
		<header className="hero hero--v5" id="top">
			<HeroNav palette={palette} />
			<Prism />
			<div className="container hero__stage">
				<HeroName />
				<HeroFoot />
			</div>
		</header>
	);
}
