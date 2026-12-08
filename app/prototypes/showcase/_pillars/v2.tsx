import type { Palette } from "../palettes";

/** Pillars variant 2: placeholder until built. */
export function PillarsV2({ palette }: { palette: Palette }) {
	return (
		<section className="pillars-v2" id="focus" aria-label="What I work on" data-palette-used={palette}>
			<div className="container">
				<p>Variant 2</p>
			</div>
		</section>
	);
}
