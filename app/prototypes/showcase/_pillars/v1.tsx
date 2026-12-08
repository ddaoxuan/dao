import type { Palette } from "../palettes";

/** Pillars variant 1: placeholder until built. */
export function PillarsV1({ palette }: { palette: Palette }) {
	return (
		<section className="pillars-v1" id="focus" aria-label="What I work on" data-palette-used={palette}>
			<div className="container">
				<p>Variant 1</p>
			</div>
		</section>
	);
}
