import { formatShortDate } from "../_article/format";
import type { Palette } from "../palettes";
import { BlueprintOverlay } from "./v2-overlay";

/**
 * Frame 2 extras (Blueprint): the title block that closes every sheet, and the measured overlay
 * (rulers, coordinates, dimension lines). Rendered by the Shell after the footer when ?frame=2.
 */
export function FrameV2({ palette, path }: { palette: Palette; path: string }) {
	// The palette already has its own cell in the footer row above.
	void palette;
	// The date this sheet was drawn on the server: a real value, not a made-up revision.
	const plotted = formatShortDate(new Date().toISOString().slice(0, 10));
	const cells: [string, string][] = [
		["Sheet", path || "/"],
		["Scale", "1 : 1"],
		["Units", "rem, 1 rem = 16 px"],
		["Grid", "8 px, majors at 40 px"],
		["Plotted", plotted],
	];
	return (
		<>
			{/* The title block repeats page facts as drafting dressing, so it stays out of the accessibility tree. */}
			<div className="bp-block" aria-hidden="true">
				<div className="container bp-block__grid">
					{cells.map(([term, value]) => (
						<div key={term} className="bp-block__cell">
							<span className="bp-block__term">{term}</span>
							<span className="bp-block__value">{value}</span>
						</div>
					))}
				</div>
			</div>
			<BlueprintOverlay />
		</>
	);
}
