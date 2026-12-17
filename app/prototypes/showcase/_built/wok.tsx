"use client";

import { useEffect, useRef } from "react";

import { mulberry32 } from "../_hero/shapes";
import { dot, reducedMotion, runStage } from "./stage";

const TAU = Math.PI * 2;
/** How deep the rim's ellipse is, seen from slightly above. */
const RIM = 0.27;
const DEPTH = 0.6;

type Strand = { hold: number; foot: number; footY: number; wave: number; phase: number; x: number; y: number; vx: number; vy: number; stiff: number };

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
		const rand = mulberry32(9);

		// Wok units: the rim is 1 to each side of the origin, y points down.
		const shell: number[] = [];
		for (let i = 0; shell.length < 1150 * 3 && i < 40000; i++) {
			const a = rand() * Math.PI;
			const v = rand();
			const ring = Math.sqrt(1 - v * v);
			const x = Math.cos(a) * ring;
			const y = Math.sin(a) * ring * RIM + v * DEPTH;
			// Lit from the upper left, with a thin rim of light low on the right.
			const light = 0.12 + 0.8 * Math.max(0, -x * 0.75 + 0.15 - v * 0.35) + 0.5 * Math.max(0, x - 0.62) * v;
			if (rand() < light * (0.35 + 0.65 * ring)) shell.push(x, y, 0.55 + light * 0.7);
		}
		const rim: number[] = [];
		for (let i = 0; i < 190; i++) {
			const a = (TAU * i) / 190;
			rim.push(Math.cos(a), Math.sin(a) * RIM);
			if (i % 2) rim.push(Math.cos(a) * 0.95, Math.sin(a) * RIM * 0.94 + 0.012);
		}
		const keel: number[] = [];
		for (let i = 1; i < 110; i++) {
			const a = (Math.PI * i) / 110;
			keel.push(Math.cos(a), Math.sin(a) * (DEPTH + 0.015) + 0.01);
		}
		const handle: number[] = [];
		for (let i = 0; i < 46; i++) {
			const t = i / 45;
			for (const side of [-1, 1]) handle.push(-0.97 - t * 0.62, -0.05 - t * 0.34 + side * (0.025 + t * 0.018));
			if (i % 3 === 0 && t > 0.25) handle.push(-0.97 - t * 0.62, -0.05 - t * 0.34);
		}
		// The pile left in the wok: loose loops, kept inside the rim.
		const pile: number[][] = [];
		for (let s = 0; s < 34; s++) {
			const cx = (rand() - 0.5) * 1.15;
			const lift = 0.2 * (1 - (cx / 0.75) ** 2);
			const cy = (rand() - 0.35) * 0.2 - lift * rand();
			const w = 0.14 + rand() * 0.2;
			const h = 0.035 + rand() * 0.05;
			const from = rand() * TAU;
			const path: number[] = [];
			for (let i = 0; i < 24; i++) {
				const a = from + (i / 24) * (2.4 + rand() * 0.02);
				const x = cx + Math.cos(a) * w;
				const y = cy + Math.sin(a * 1.15) * h;
				if ((x / 0.88) ** 2 + (Math.max(0, y) / (RIM * 0.82)) ** 2 < 1) path.push(x, y);
			}
			pile.push(path);
		}
		const strands: Strand[] = Array.from({ length: 13 }, (_, i) => {
			const u = i / 12 - 0.5;
			return { hold: u * 0.3, foot: u * 0.95 + (rand() - 0.5) * 0.12, footY: -0.02 + (rand() - 0.5) * 0.12, wave: 0.012 + rand() * 0.02, phase: rand() * TAU, x: 0, y: 0, vx: 0, vy: 0, stiff: 26 + rand() * 26 };
		});
		const steam = Array.from({ length: 130 }, () => ({ x: (rand() - 0.5) * 1.5, t: rand(), speed: 0.07 + rand() * 0.07, phase: rand() * TAU, r: 0.6 + rand() * 0.7 }));

		let cx = 0;
		let cy = 0;
		let unit = 1;
		let top = -1.8;
		const REST = { x: 0.08, y: -1.12 };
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
				const goalX = aim.on ? REST.x + Math.max(-0.4, Math.min(0.14, (aim.x - REST.x) * 0.7)) : REST.x + (still ? 0 : Math.sin(time * 0.7) * 0.05);
				const goalY = aim.on ? Math.max(-1.45, Math.min(-0.75, aim.y)) : REST.y + (still ? 0 : Math.sin(time * 0.9) * 0.09);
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
					const x = s.x * (1 - s.t * 0.35) + Math.sin(s.t * 7 + s.phase + time * 0.25 * (still ? 0 : 1)) * 0.1 * (0.3 + s.t) + (sticks.x - REST.x) * 0.5 * s.t;
					paint(inks.quiet, Math.sin(Math.min(1, s.t * 1.04) * Math.PI) ** 1.2 * 0.6, () => dot(ctx, X(x), Y(y), px * s.r));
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
					for (const path of pile) for (let i = 0; i < path.length; i += 2) dot(ctx, X(path[i]), Y(path[i + 1]), px * 1.15);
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
