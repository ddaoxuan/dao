import type { Palette } from "../palettes";
import { HeroFoot, HeroName, HeroNav, HeroPortrait } from "./shared";

/** The hero as it is: the name across the field, the duotone portrait behind the second line. */
export function HeroCurrent({ palette }: { palette: Palette }) {
	return (
		<header className="hero" id="top">
			<HeroNav palette={palette} />
			<div className="container hero__stage">
				<HeroPortrait />
				<HeroName />
				<HeroFoot />
			</div>
		</header>
	);
}
