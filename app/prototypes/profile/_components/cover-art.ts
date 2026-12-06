// Generated cover art: diagonal bands of light drawn from a post's slug, in the
// page's ember ramp. Deliberately unlike the GitHub heatmap, so the one real
// data grid on the page is never imitated. Deterministic: a post's cover, its
// OG image and every rebuild agree.

export type Band = { size: number; level: 0 | 1 | 2 | 3 | 4 };
export type CoverArt = { angle: number; bands: Band[] };

function seedOf(text: string): number {
	let h = 2166136261;
	for (let i = 0; i < text.length; i++) {
		h ^= text.charCodeAt(i);
		h = Math.imul(h, 16777619);
	}
	return h >>> 0;
}

function rng(seed: number) {
	let s = seed || 1;
	return () => {
		s ^= s << 13;
		s ^= s >>> 17;
		s ^= s << 5;
		return (s >>> 0) / 4294967296;
	};
}

/**
 * An angle anywhere from 15 to 165 degrees and 7 to 15 bands whose sizes sum to 1: a hot core
 * at a slug-chosen position, cut by dark gaps, so each cover reads differently at a glance.
 */
export function coverArt(slug: string): CoverArt {
	const rand = rng(seedOf(slug));
	const angle = Math.round(15 + rand() * 150);
	const count = 7 + Math.floor(rand() * 9);
	const peak = rand() * count;
	const spread = count / (1.6 + rand() * 2);
	const raw = Array.from({ length: count }, (_, i) => {
		const heat = Math.max(0, 1 - Math.abs(i - peak) / spread);
		const gap = rand() < 0.3;
		const level = gap ? 0 : Math.max(0, Math.min(4, Math.round(heat * 4 + (rand() - 0.5))));
		return { weight: gap ? 0.15 + rand() * 0.3 : 0.4 + rand() * 1.4, level: level as Band["level"] };
	});
	const total = raw.reduce((sum, b) => sum + b.weight, 0);
	return { angle, bands: raw.map((b) => ({ size: b.weight / total, level: b.level })) };
}

/** The bands as CSS gradient stops over the given level colours, e.g. for a stand-in frame. */
export function bandStops(art: CoverArt, colours: readonly string[]): string {
	let at = 0;
	const stops = art.bands.map((b) => {
		const from = (at * 100).toFixed(2);
		at += b.size;
		const to = (at * 100).toFixed(2);
		return `${colours[b.level]} ${from}% ${to}%`;
	});
	return `linear-gradient(${art.angle}deg, ${stops.join(", ")})`;
}
