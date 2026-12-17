/**
 * Where each screenshot is cut. `x`/`y` are the point of the 2160 x 1350 shot that sits at the
 * top centre of its slice, `k` how far it is magnified over the opened view (the whole screen).
 * Slices are the wide layout, bands the narrow one.
 */
export type Crop = { x: number; y: number; k: number };
type Cut = { slice: Crop; band: Crop };

export const CUTS: Record<string, Cut> = {
	// The paddler, stopping short of the product card that covers his knees (v5.css pins that edge).
	"enterprise-commerce": { slice: { x: 1378, y: 490, k: 3.15 }, band: { x: 1255, y: 490, k: 3.3 } },
	// The purple Wordtune card, cropped to its open window.
	listedai: { slice: { x: 932, y: 694, k: 4.5 }, band: { x: 850, y: 694, k: 4.2 } },
	// Noodles in the wok, under the last line of the hero copy.
	smakiazjisiemianowice: { slice: { x: 1342, y: 866, k: 3.3 }, band: { x: 1506, y: 868, k: 3.4 } },
	// The house and its terrace on the plan.
	"land-visualizer": { slice: { x: 1112, y: 668, k: 4.4 }, band: { x: 1296, y: 672, k: 3.6 } },
	// The lit edge of the globe, snow to sea, against the dark.
	"places-visited": { slice: { x: 1330, y: 262, k: 3.5 }, band: { x: 1470, y: 262, k: 3 } },
};

const TILE = 12;
const ROWS = 30;
/** Left empty past the solid end (hidden under the foot), or the solid bleeds round to the far edge. */
const PAD = 4;

/** A halftone as a mask tile: rows of dots that grow until they close into a solid, downwards or leftwards. */
function halftone(leftwards = false) {
	const step = TILE / 2;
	const height = ROWS * step;
	let path = "";
	for (let row = 0; row <= ROWS; row++) {
		const t = row / ROWS;
		const r = 0.5 + (TILE * 0.52 - 0.5) * t ** 1.15;
		const y = row * step;
		for (const x of row % 2 ? [0, TILE] : [TILE / 2]) {
			const [cx, cy] = leftwards ? [PAD + height - y, x] : [x, y];
			path += `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
		}
	}
	const d = path.replace(/\d+\.\d{3,}/g, (n) => Number(n).toFixed(2));
	const [w, h] = leftwards ? [height + PAD, TILE] : [TILE, height + PAD];
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><path d="${d}"/></svg>`;
	return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/** Drawn at 12 x 184px (or 184 x 12); the CSS sets the size. */
export const HALFTONE = { down: halftone(), left: halftone(true) };
