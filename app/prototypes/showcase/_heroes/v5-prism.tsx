"use client";

import { useEffect, useRef } from "react";

/** One triangle cap of the prism: a glass fill, a light sheen and a hairline edge. */
function Cap({ id, side }: { id: string; side: "front" | "back" }) {
	return (
		<div className={`hero5__face hero5__cap hero5__cap--${side}`}>
			<svg viewBox="0 0 100 86.6" preserveAspectRatio="none" focusable="false" aria-hidden="true">
				<defs>
					<linearGradient id={`${id}-glass`} x1="0.2" y1="0" x2="0.8" y2="1">
						<stop offset="0" style={{ stopColor: "var(--color-name)", stopOpacity: 0.2 }} />
						<stop offset="0.55" style={{ stopColor: "var(--color-name)", stopOpacity: 0.05 }} />
						<stop offset="1" style={{ stopColor: "var(--color-signal)", stopOpacity: 0.16 }} />
					</linearGradient>
				</defs>
				<polygon points="50,0 100,86.6 0,86.6" fill={`url(#${id}-glass)`} />
				<polygon className="hero5__sheen" points="50,0 100,86.6 0,86.6" />
				<polygon className="hero5__edge" points="50,0.6 99.4,86.2 0.6,86.2" vectorEffect="non-scaling-stroke" />
			</svg>
		</div>
	);
}

/**
 * A glass prism turning slowly over a soft floor light. The object is plain CSS 3D;
 * this component only pauses the turn while the hero is offscreen.
 */
export function Prism() {
	const ref = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		const io = new IntersectionObserver(([entry]) => {
			el.toggleAttribute("data-paused", !entry.isIntersecting);
		});
		io.observe(el);
		return () => io.disconnect();
	}, []);

	return (
		<div className="hero5__art" ref={ref} aria-hidden="true">
			<div className="hero5__halo" />
			<div className="hero5__floor" />
			<div className="hero5__caustic" />
			<div className="hero5__view">
				<div className="hero5__tilt">
					<div className="hero5__prism">
						<Cap id="hero5-back" side="back" />
						<div className="hero5__face hero5__side hero5__side--base" />
						<div className="hero5__face hero5__side hero5__side--left" />
						<div className="hero5__face hero5__side hero5__side--right" />
						<div className="hero5__face hero5__beam" />
						<Cap id="hero5-front" side="front" />
					</div>
				</div>
			</div>
		</div>
	);
}
