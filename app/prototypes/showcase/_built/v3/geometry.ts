/*
 * One world, one camera. The slabs (CSS 3D), the dotted floor and the leader lines (canvas) all use
 * the numbers here, so they stay in register. Units are design pixels at `base` width; y points down,
 * the floor is y = 0, and every screen faces +z.
 */

/** A browser window: the screenshot (16:10) under a thin address bar. */
export const SLAB = { w: 760, shot: 475, bar: 30, t: 16 };
export const SLAB_H = SLAB.shot + SLAB.bar;
export const PHONE = { w: 152, h: 329, t: 12 };

export type Vec = { x: number; y: number; z: number };

export type Place = {
	/** Left edge of the slab on the floor, and its plane. */
	x: number;
	z: number;
	/** Where along the slab's foot its leader line starts, 0 to 1. */
	foot: number;
	/** The phone's left edge and how far in front of the slab it stands. */
	phone?: { x: number; z: number };
};

export type Scene = {
	base: number;
	/** The widest the drawing is ever shown, in CSS pixels. */
	max: number;
	height: number;
	perspective: number;
	/** World origin on the drawing. */
	cx: number;
	cy: number;
	/** The eye's height on the drawing (perspective-origin y). */
	eye: number;
	yaw: number;
	pitch: number;
	places: Place[];
};

/*
 * Camera pitch is 0 at rest with the eye set well above: a two-point perspective, the way a view
 * camera with its lens shifted photographs a building, so every upright edge stays upright.
 */
export const WIDE: Scene = {
	base: 1440,
	max: 1440,
	height: 750,
	perspective: 1500,
	cx: -30,
	cy: 690,
	eye: -80,
	yaw: 37,
	pitch: 0,
	places: [
		{ x: 0, z: 0, foot: 0.118 },
		{ x: 804, z: -120, foot: 0.3, phone: { x: 520, z: 170 } },
		{ x: 1535, z: -240, foot: 0.36, phone: { x: 520, z: 170 } },
		{ x: 2278, z: -360, foot: 0.42 },
		{ x: 3087, z: -480, foot: 0.38 },
	],
};

/* The portrait drawing: the same row seen from higher up, turned the other way so it climbs the page.
 * The slabs overlap too closely here for the phones, so they stay out. */
export const NARROW: Scene = {
	base: 780,
	max: 560,
	height: 1500,
	perspective: 1700,
	cx: 756,
	cy: 1390,
	eye: -960,
	yaw: -33,
	pitch: 0,
	places: [
		{ x: -760, z: 0, foot: 0.026 },
		{ x: -984, z: -180, foot: 0.008 },
		{ x: -1219, z: -360, foot: 0.002 },
		{ x: -1476, z: -540, foot: 0.007 },
		{ x: -1732, z: -720, foot: 0.047 },
	],
};

export type Camera = { yaw: number; pitch: number };

/** World point to drawing point, with the same maths as the CSS perspective and transform. */
export function projector(scene: Scene, camera: Camera) {
	const ya = (camera.yaw * Math.PI) / 180;
	const pa = (camera.pitch * Math.PI) / 180;
	const cy = Math.cos(ya);
	const sy = Math.sin(ya);
	const cp = Math.cos(pa);
	const sp = Math.sin(pa);
	const ox = scene.base / 2;
	return (p: Vec) => {
		const x1 = p.x * cy + p.z * sy;
		const z1 = -p.x * sy + p.z * cy;
		const y2 = p.y * cp + z1 * sp;
		const z2 = -p.y * sp + z1 * cp;
		const s = scene.perspective / Math.max(1, scene.perspective - z2);
		return { x: ox + (scene.cx - ox + x1) * s, y: scene.eye + (scene.cy - scene.eye + y2) * s, s, z: z2 };
	};
}

export const worldTransform = ({ yaw, pitch }: Camera) => `rotateX(${(-pitch).toFixed(3)}deg) rotateY(${yaw.toFixed(3)}deg)`;

/** How much of slab `i`, from its near edge, stands behind the slab in front of it (0 to 1). */
export function hidden(scene: Scene, i: number) {
	if (i === 0) return 0;
	const project = projector(scene, scene);
	const front = scene.places[i - 1];
	const place = scene.places[i];
	const edge = project({ x: front.x + SLAB.w, y: 0, z: front.z }).x;
	let lo = 0;
	let hi = 1;
	for (let n = 0; n < 24; n++) {
		const mid = (lo + hi) / 2;
		if (project({ x: place.x + SLAB.w * mid, y: 0, z: place.z }).x < edge) lo = mid;
		else hi = mid;
	}
	return Math.round(lo * 1000) / 1000;
}
