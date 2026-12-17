import { HeroFoot, HeroName, HeroNav } from "./shared";
import { ParticleFace } from "./particles";
import "./hero.css";

/**
 * The hero: the name beside a stippled portrait, one screen tall.
 * The dots come back small beside the next two sections, as a bag and an agent graph.
 */
export function Hero() {
	return (
		<header className="hero" id="top">
			<HeroNav />
			<div className="container hero3__stage">
				<div className="hero3__text">
					<HeroName />
					<HeroFoot />
				</div>
				<ParticleFace />
			</div>
		</header>
	);
}
