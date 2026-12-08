import type { Palette } from "../palettes";
import { HeroCurrent } from "./current";

/** Hero variant 1: placeholder until built. */
export function HeroV1({ palette }: { palette: Palette }) {
	return <HeroCurrent palette={palette} />;
}
