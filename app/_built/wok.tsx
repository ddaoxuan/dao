"use client";

import { useEffect, useRef } from "react";

import { dot } from "../_lib/dots";
import { reducedMotion, runStage } from "./stage";
import { DEPTH, REST, wokParts } from "./wok-parts";

/**
 * Noodles lifted out of a wok, after the picture at the top of the restaurant's site: the wok is
 * stippled from its own geometry, and each noodle is a curve whose belly lags behind the chopsticks.
 */
export function Wok() {
	const canvasRef = useRef<HTMLCanvasElement>(null);

	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const still = reducedMotion();
		const { shell, rim, keel, handle, pile, strands, steam } = wokParts();

		let cx = 0;
		let cy = 0;
		let unit = 1;
		let top = -1.8;
		const sticks = { ...REST };
		const aim = { x: 0, y: 0, on: false };
		for (const s of strands) {
			s.x = (REST.x + s.hold + s.foot) / 2;
			s.y = REST.y / 2;
		}

		const stage = runStage(canvas, (inks) => ({
			resize: (w, h) => {
				unit = Math.min(w / 2.75, h / 2.75);
				cx = w * 0.5 + unit * 0.26;
				cy = h - unit * (DEPTH + 0.06);
				top = -cy / unit;
			},
			frame: (ctx, dt, time) => {
				const X = (x: number) => cx + x * unit;
				const Y = (y: number) => cy + y * unit;
				const px = Math.max(0.9, unit * 0.0062);
				const goalX = aim.on
					? REST.x + Math.max(-0.4, Math.min(0.14, (aim.x - REST.x) * 0.7))
					: REST.x + (still ? 0 : Math.sin(time * 0.7) * 0.05);
				const goalY = aim.on
					? Math.max(-1.45, Math.min(-0.75, aim.y))
					: REST.y + (still ? 0 : Math.sin(time * 0.9) * 0.09);
				const follow = 1 - Math.exp(-dt * 5);
				sticks.x += (goalX - sticks.x) * follow;
				sticks.y += (goalY - sticks.y) * follow;

				const paint = (colour: string, alpha: number, add: () => void) => {
					ctx.fillStyle = colour;
					ctx.globalAlpha = alpha;
					ctx.beginPath();
					add();
					ctx.fill();
				};

				for (const s of steam) {
					if (!still) s.t = (s.t + dt * s.speed) % 1;
					const y = -0.15 + (top + 0.2) * s.t;
					const x =
						s.x * (1 - s.t * 0.35) +
						Math.sin(s.t * 7 + s.phase + time * 0.25 * (still ? 0 : 1)) * 0.1 * (0.3 + s.t) +
						(sticks.x - REST.x) * 0.5 * s.t;
					paint(inks.quiet, Math.sin(Math.min(1, s.t * 1.04) * Math.PI) ** 1.2 * 0.6, () =>
						dot(ctx, X(x), Y(y), px * s.r),
					);
				}

				paint(inks.quiet, 1, () => {
					for (let i = 0; i < shell.length; i += 3) dot(ctx, X(shell[i]), Y(shell[i + 1]), px * shell[i + 2]);
					for (let i = 0; i < handle.length; i += 2) dot(ctx, X(handle[i]), Y(handle[i + 1]), px * 0.85);
					for (let i = 0; i < keel.length; i += 2) dot(ctx, X(keel[i]), Y(keel[i + 1]), px * 0.7);
				});
				paint(inks.ink, 1, () => {
					for (let i = 0; i < rim.length; i += 2) dot(ctx, X(rim[i]), Y(rim[i + 1]), px);
				});
				paint(inks.signal, 1, () => {
					for (const path of pile)
						for (let i = 0; i < path.length; i += 2) dot(ctx, X(path[i]), Y(path[i + 1]), px * 1.15);
				});

				for (const s of strands) {
					const ax = sticks.x + s.hold;
					// Draped along the lower chopstick, which slopes up to the right.
					const ay = sticks.y + 0.1 - ((s.hold + 0.3) / 1.15) * 0.34;
					const midX = (ax * 0.8 + s.foot * 1.2) / 2;
					const midY = (ay + s.footY) / 2 + 0.16;
					if (still || !dt) {
						s.x = midX;
						s.y = midY;
					} else {
						s.vx += ((midX - s.x) * s.stiff - s.vx * 3.2) * dt;
						s.vy += ((midY - s.y) * s.stiff - s.vy * 3.2) * dt;
						s.x += s.vx * dt;
						s.y += s.vy * dt;
					}
					// Loop over the chopsticks, then down to the pile.
					paint(inks.signal, 1, () => {
						for (let i = 0; i <= 56; i++) {
							const t = i / 56;
							const q = 1 - t;
							const x = q * q * ax + 2 * q * t * s.x + t * t * s.foot + Math.sin(t * 9 + s.phase) * s.wave * (0.4 + t);
							const y = q * q * ay + 2 * q * t * s.y + t * t * s.footY;
							dot(ctx, X(x), Y(y), px * 1.15);
						}
					});
				}
				paint(inks.ink, 1, () => {
					for (const gap of [-0.035, 0.045])
						for (let i = 0; i < 84; i++) {
							const t = i / 83;
							const x = sticks.x - 0.3 + t * 1.15;
							const y = sticks.y + 0.07 - t * 0.38 + gap * (1 + t * 1.4);
							for (const side of [-1, 1]) dot(ctx, X(x), Y(y + side * (0.006 + t * 0.009)), px * 0.8);
						}
				});
				ctx.globalAlpha = 1;
				return !still;
			},
		}));

		const onMove = (e: PointerEvent) => {
			const rect = canvas.getBoundingClientRect();
			aim.x = (e.clientX - rect.left - cx) / unit;
			aim.y = (e.clientY - rect.top - cy) / unit;
			aim.on = true;
		};
		const onLeave = () => {
			aim.on = false;
		};
		if (!still) {
			canvas.addEventListener("pointermove", onMove, { passive: true });
			for (const name of ["pointerleave", "pointercancel"] as const) canvas.addEventListener(name, onLeave);
		}
		return () => {
			canvas.removeEventListener("pointermove", onMove);
			for (const name of ["pointerleave", "pointercancel"] as const) canvas.removeEventListener(name, onLeave);
			stage.destroy();
		};
	}, []);

	return <canvas className="built-wok__canvas" ref={canvasRef} aria-hidden="true" />;
}
