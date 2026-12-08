import type { Palette } from "../palettes";

/** Pillars variant 3: placeholder until built. */
export function PillarsV3({ palette }: { palette: Palette }) {
	return (
		<section className="pillars-v3" id="focus" aria-label="What I work on" data-palette-used={palette}>
			<div className="container">
				<p>Variant 3</p>
			</div>
		</section>
	);
}
