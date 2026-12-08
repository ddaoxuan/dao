import type { Palette } from "../palettes";
import "./hero-v2.css";
import { HeroFoot, HeroName, HeroNav } from "./shared";
import { FactoryLine } from "./v2-factory";

/** Hero variant 2: a quiet software factory line runs behind the name, spec to merge. */
export function HeroV2({ palette }: { palette: Palette }) {
	return (
		<header className="hero hero--v2" id="top">
			<div className="factory" aria-hidden="true">
				<FactoryLine />
			</div>
			<HeroNav palette={palette} />
			<div className="container hero__stage">
				<HeroName />
				<HeroFoot />
			</div>
		</header>
	);
}
