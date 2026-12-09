import type { Palette } from "../palettes";
import "./hero-v1.css";
import { HeroFoot, HeroName, HeroNav } from "./shared";
import { GITHUB_USER, getContributions } from "./v1-contributions";
import { ContributionTerrain } from "./v1-terrain";

/** Hero variant 1: his real GitHub calendar for the last 12 months as a scan-line landscape under the name. */
export async function HeroV1({ palette }: { palette: Palette }) {
	const days = await getContributions();
	return (
		<header className="hero hero--v1" id="top">
			<div className="terrain" aria-hidden="true">
				<ContributionTerrain days={days} />
			</div>
			<HeroNav palette={palette} />
			<div className="container hero__stage">
				<HeroName />
				<div className="terrain__row">
					<HeroFoot />
					<a className="terrain__caption" href={`https://github.com/${GITHUB_USER}`} target="_blank" rel="noopener noreferrer">
						github.com/{GITHUB_USER}, last 12 months
					</a>
				</div>
			</div>
		</header>
	);
}
