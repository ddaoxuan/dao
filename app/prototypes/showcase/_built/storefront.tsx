"use client";

import { Button } from "@ui-sdk/react/button";
import { type ReactNode, useEffect, useRef, useState } from "react";

import { mulberry32 } from "../_hero/shapes";
import { type Stage, bytes, dot, reducedMotion, runStage } from "./stage";

/** The kayak was stippled from the demo's product photo, 1200 by 680. */
const PHOTO = { w: 1200, h: 680 };
const POUR = 1.7;

type Kayak = { n: number; x: Float32Array; y: Float32Array; tone: Float32Array; hull: Uint8Array };

function unpack(base64: string): Kayak {
	const raw = bytes(base64);
	const n = raw.length / 4;
	const kayak = { n, x: new Float32Array(n), y: new Float32Array(n), tone: new Float32Array(n), hull: new Uint8Array(n) };
	for (let i = 0; i < n; i++) {
		const [a, b, c, d] = raw.subarray(i * 4, i * 4 + 4);
		kayak.x[i] = ((a << 4) | (b >> 4)) / 4095;
		kayak.y[i] = (((b & 15) << 8) | c) / 4095;
		kayak.tone[i] = (d & 15) / 15;
		kayak.hull[i] = d >> 4;
	}
	return kayak;
}

/** The bag's outline and its filling, in a box 1 wide and 1.12 tall; the filling is sorted from the bottom up. */
function bagShape() {
	const rand = mulberry32(5);
	const outline: number[] = [];
	const line = (ax: number, ay: number, bx: number, by: number, k: number) => {
		for (let i = 0; i < k; i++) outline.push(ax + ((bx - ax) * i) / k, ay + ((by - ay) * i) / k);
	};
	line(0.1, 0.36, 0.9, 0.36, 26);
	line(0.9, 0.36, 1, 1.1, 25);
	line(1, 1.1, 0, 1.1, 32);
	line(0, 1.1, 0.1, 0.36, 25);
	for (let i = 0; i <= 30; i++) {
		const a = Math.PI + (Math.PI * i) / 30;
		outline.push(0.5 + Math.cos(a) * 0.2, 0.22 + Math.sin(a) * 0.2);
	}
	line(0.3, 0.22, 0.3, 0.5, 9);
	line(0.7, 0.22, 0.7, 0.5, 9);
	const fill: [number, number][] = [];
	for (let y = 1.055; y > 0.5; y -= 0.036)
		for (let x = 0.05; x < 0.96; x += 0.036) {
			const px = x + (rand() - 0.5) * 0.02;
			const inset = ((1.1 - y) / 0.74) * 0.1 + 0.04;
			if (px > inset && px < 1 - inset) fill.push([px, y + (rand() - 0.5) * 0.02]);
		}
	return { outline, fill };
}

export function Storefront({ product, price, children }: { product: string; price: string; children: ReactNode }) {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const kayakRef = useRef<HTMLDivElement>(null);
	const bagRef = useRef<HTMLDivElement>(null);
	const pourRef = useRef<() => void>(() => {});
	const [added, setAdded] = useState(false);

	useEffect(() => {
		const canvas = canvasRef.current;
		const kayakBox = kayakRef.current;
		const bagBox = bagRef.current;
		if (!canvas || !kayakBox || !bagBox) return;
		let stage: Stage | null = null;
		let gone = false;
		let off = () => {};

		import("./kayak.json").then((data) => {
			if (gone) return;
			const still = reducedMotion();
			const narrow = kayakBox.clientWidth < 640;
			const kayak = unpack(narrow ? data.default.small : data.default.big);
			const { n } = kayak;
			const rand = mulberry32(3);
			const bag = bagShape();

			const group = new Uint8Array(n);
			const weight = new Float32Array(n);
			const speed = new Float32Array(n);
			const spread = new Float32Array(n * 2);
			for (let i = 0; i < n; i++) {
				group[i] = kayak.hull[i] ? (kayak.tone[i] > 0.72 + 0.35 * rand() ? 0 : 1) : 2;
				weight[i] = kayak.hull[i] ? 1.3 + kayak.tone[i] * 1.1 : 1.35;
				speed[i] = 3 + rand() * 4;
				spread[i * 2] = rand();
				spread[i * 2 + 1] = rand();
			}

			const pos = new Float32Array(n * 2);
			const k = { x: 0, y: 0, w: 1 };
			const b = { x: 0, y: 0, w: 1 };
			let placed = false;
			let sold = 0;
			let shown = 0;
			// Seconds into a pour, or below zero when the kayak is whole.
			let pouring = -1;
			// 0..1: how much of the kayak has come back after a pour (or has gathered on arrival).
			let gathered = still ? 1 : 0;
			let bump = 0;
			const mouse = { x: 0, y: 0, target: 0, push: 0 };

			const home = (i: number, time: number): [number, number] => {
				const ux = kayak.x[i] - 0.5;
				const uy = kayak.y[i] - 0.27;
				const tilt = still ? 0 : Math.sin(time * 0.7) * 0.012;
				const bob = still ? 0 : Math.sin(time * 0.9) * 0.004;
				return [k.x + (0.5 + ux * Math.cos(tilt) - uy * Math.sin(tilt)) * k.w, k.y + (0.27 + ux * Math.sin(tilt) + uy * Math.cos(tilt) + bob) * k.w];
			};

			stage = runStage(canvas, (inks, kick) => {
				pourRef.current = () => {
					sold = 1;
					if (still) shown = 1;
					else if (pouring < 0) pouring = 0;
					kick();
				};
				return {
					resize: () => {
						const base = canvas.getBoundingClientRect();
						const kr = kayakBox.getBoundingClientRect();
						const br = bagBox.getBoundingClientRect();
						Object.assign(k, { x: kr.left - base.left, y: kr.top - base.top, w: kr.width });
						Object.assign(b, { x: br.left - base.left, y: br.top - base.top, w: br.width });
						for (let i = 0; i < n; i++) {
							const [hx, hy] = home(i, 0);
							pos[i * 2] = placed || still ? hx : hx + (rand() - 0.5) * k.w * 0.7;
							pos[i * 2 + 1] = placed || still ? hy : hy + (rand() - 0.5) * k.w * 0.5;
						}
						placed = true;
					},
					frame: (ctx, dt, time) => {
						if (pouring >= 0) {
							pouring += dt;
							if (pouring > POUR) {
								pouring = -1;
								gathered = 0;
								bump = 1;
								for (let i = 0; i < n; i++) {
									const [hx, hy] = home(i, time);
									pos[i * 2] = hx + (rand() - 0.5) * k.w * 0.16;
									pos[i * 2 + 1] = hy + (rand() - 0.5) * k.w * 0.16;
								}
							}
						} else gathered = Math.min(1, gathered + dt * 0.9);
						shown += (sold - shown) * (still ? 1 : 1 - Math.exp(-dt * (pouring > 0.5 || pouring < 0 ? 2.4 : 0)));
						bump *= Math.exp(-dt * 5);
						mouse.push += (mouse.target - mouse.push) * (1 - Math.exp(-dt * 5));

						const size = (k.w / PHOTO.w) * (narrow ? 1.75 : 1.02);
						const reach = k.w * 0.11;
						const mouthX = b.x + b.w * 0.5;
						const mouthY = b.y + b.w * 0.38;
						const colours = [inks.ink, inks.signal, inks.quiet];
						const flow = 1 - Math.exp(-dt * 1);
						for (let g = 0; g < 3; g++) {
							ctx.fillStyle = colours[g];
							ctx.beginPath();
							for (let i = 0; i < n; i++) {
								if (group[i] !== g) continue;
								let r = weight[i] * size;
								let x: number;
								let y: number;
								if (pouring >= 0) {
									// Stern first: the end nearest the bag lets go before the bow.
									const start = (1 - kayak.x[i]) * 0.65 + spread[i * 2] * 0.22;
									const t = Math.min(1, Math.max(0, (pouring - start) / 0.8));
									const e = t * t * (3 - 2 * t);
									const ax = pos[i * 2];
									const ay = pos[i * 2 + 1];
									const cx = ax * 0.35 + mouthX * 0.65;
									const cy = Math.min(ay, mouthY) - k.w * (0.04 + spread[i * 2 + 1] * 0.1);
									const ex = mouthX + (spread[i * 2] - 0.5) * b.w * 0.5;
									const ey = mouthY + t * b.w * 0.3;
									x = (1 - e) * (1 - e) * ax + 2 * (1 - e) * e * cx + e * e * ex;
									y = (1 - e) * (1 - e) * ay + 2 * (1 - e) * e * cy + e * e * ey;
									if (t >= 1) continue;
								} else {
									let [tx, ty] = home(i, time);
									if (!still) {
										tx += Math.sin(time * 0.6 + ty * 0.012) * 1.4;
										ty += Math.cos(time * 0.5 + tx * 0.01) * 1.4;
									}
									if (mouse.push > 0.01) {
										const dx = tx - mouse.x;
										const dy = ty - mouse.y;
										const d = Math.hypot(dx, dy) + 0.01;
										if (d < reach) {
											const shove = (1 - d / reach) ** 2 * reach * 0.3 * mouse.push;
											tx += (dx / d) * shove;
											ty += (dy / d) * shove;
										}
									}
									const f = still ? 1 : 1 - (1 - flow) ** speed[i];
									pos[i * 2] += (tx - pos[i * 2]) * f;
									pos[i * 2 + 1] += (ty - pos[i * 2 + 1]) * f;
									x = pos[i * 2];
									y = pos[i * 2 + 1];
									r *= Math.min(1, Math.max(0, gathered * 2.2 - spread[i * 2] * 1.2));
								}
								if (r > 0.05) dot(ctx, x, y, r);
							}
							ctx.fill();
						}

						// The bag: an outline in dots that swells as a kayak lands, and fills from the bottom.
						const squash = 1 + bump * 0.07;
						const bx = (u: number) => b.x + (0.5 + (u - 0.5) * squash) * b.w;
						const by = (v: number) => b.y + (1.1 - (1.1 - v) / squash) * b.w;
						const br = Math.max(1, b.w * 0.0095);
						ctx.fillStyle = inks.ink;
						ctx.beginPath();
						for (let i = 0; i < bag.outline.length; i += 2) dot(ctx, bx(bag.outline[i]), by(bag.outline[i + 1]), br);
						ctx.fill();
						const lit = Math.round(Math.min(shown, 1) * bag.fill.length);
						for (const [from, to, colour, scale] of [[0, lit, inks.signal, 1.25], [lit, bag.fill.length, inks.quiet, 0.5]] as const) {
							ctx.fillStyle = colour;
							ctx.beginPath();
							for (let i = from; i < to; i++) dot(ctx, bx(bag.fill[i][0]), by(bag.fill[i][1]), br * scale);
							ctx.fill();
						}
						return !still;
					},
				};
			});

			const onMove = (e: PointerEvent) => {
				if (e.pointerType !== "mouse" || still) return;
				const rect = canvas.getBoundingClientRect();
				mouse.x = e.clientX - rect.left;
				mouse.y = e.clientY - rect.top;
				mouse.target = mouse.x > 0 && mouse.y > 0 && mouse.x < rect.width && mouse.y < rect.height ? 1 : 0;
			};
			window.addEventListener("pointermove", onMove, { passive: true });
			off = () => window.removeEventListener("pointermove", onMove);
		});

		return () => {
			gone = true;
			off();
			stage?.destroy();
		};
	}, []);

	// One kayak per visit: the first click pours it in and fills the bag; after that the button only says so.
	const add = () => {
		if (added) return;
		setAdded(true);
		pourRef.current();
	};

	return (
		<div className="built-shop" data-added={added || undefined}>
			<canvas className="built-shop__canvas" ref={canvasRef} aria-hidden="true" />
			<div className="built-shop__text">{children}</div>
			<div className="built-shop__kayak" ref={kayakRef} aria-hidden="true" onClick={add} />
			<div className="built-shop__till">
				<p className="built-shop__product">
					{product}
					<span>From {price}</span>
				</p>
				<Button className={`button built-shop__add${added ? " button--quiet" : ""}`} onClick={add} disabled={added} focusableWhenDisabled>
					{added ? "In your bag" : "Add to bag"}
				</Button>
				<span className="built-sr" role="status">
					{added ? "Added to bag" : ""}
				</span>
			</div>
			<div className="built-shop__bag">
				<div className="built-shop__bag-art" ref={bagRef} aria-hidden="true" />
			</div>
		</div>
	);
}
