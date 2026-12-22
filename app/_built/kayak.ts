import { bytes } from "./stage";

export type Kayak = { n: number; x: Float32Array; y: Float32Array; tone: Float32Array; hull: Uint8Array };

/** The kayak's dots from kayak.json: x and y in 0..1 of the photo's width, a 0..1 tone, and whether a dot is hull. */
export function unpack(base64: string): Kayak {
	const raw = bytes(base64);
	const n = raw.length / 4;
	const kayak = {
		n,
		x: new Float32Array(n),
		y: new Float32Array(n),
		tone: new Float32Array(n),
		hull: new Uint8Array(n),
	};
	for (let i = 0; i < n; i++) {
		const [a, b, c, d] = raw.subarray(i * 4, i * 4 + 4);
		kayak.x[i] = ((a << 4) | (b >> 4)) / 4095;
		kayak.y[i] = (((b & 15) << 8) | c) / 4095;
		kayak.tone[i] = (d & 15) / 15;
		kayak.hull[i] = d >> 4;
	}
	return kayak;
}
