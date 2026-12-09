"use client";

import { useEffect, useRef } from "react";

import type { ContributionDay } from "./v1-contributions-parse";
import { type Rgb, mountScene, readToken, rgba } from "./v1-canvas";

type Week = { total: number; days: (ContributionDay | null)[] };

/** Groups the calendar into Sunday-first weeks, oldest on the left, like GitHub draws it. */
export function toWeeks(days: ContributionDay[]): Week[] {
	if (!days.length) return [];
	const first = new Date(`${days[0].date}T00:00:00Z`);
	const offset = first.getUTCDay();
	const weeks: Week[] = [];
	for (const day of days) {
		const index = Math.round((Date.parse(`${day.date}T00:00:00Z`) - first.getTime()) / 86400000) + offset;
		const w = Math.floor(index / 7);
		while (weeks.length <= w) weeks.push({ total: 0, days: Array(7).fill(null) });
		weeks[w].days[index % 7] = day;
		weeks[w].total += day.count;
	}
	return weeks;
}

/** A stable 0..1 hash so quiet days get varied stubs without Math.random. */
function hash(a: number, b: number): number {
	const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
	return s - Math.floor(s);
}

/** Alpha per contribution level, 0 to 4; level 4 is drawn in the signal colour. */
const ALPHA = [0.11, 0.2, 0.27, 0.34, 0.62];

function terrainScene(weeks: Week[], colors: { line: Rgb; signal: Rgb }) {
	let W = 0;
	let H = 0;
	let gap = 5;
	let heights: number[] = [];
	const pointer = { x: 0, y: 0, on: false, k: 0 };
	const maxTotal = Math.max(1, ...weeks.map((w) => w.total));
	const paths: Path2D[] = [];

	function paint(ctx: CanvasRenderingContext2D, t: number, motion: boolean, dt: number) {
		if (!W || !weeks.length) return;
		pointer.k += ((pointer.on ? 1 : 0) - pointer.k) * Math.min(1, dt * 4);
		for (let i = 0; i < 5; i++) paths[i] = new Path2D();

		const cols = weeks.length;
		const colW = W / cols;
		const rows = Math.floor(H / gap);
		const R = 140;

		for (let c = 0; c < cols; c++) {
			const week = weeks[c];
			const x0 = c * colW;
			// The skyline breathes very slightly, each week a little out of phase.
			const top = heights[c] * (motion ? 1 + 0.025 * Math.sin(t * 0.45 + c * 0.35) : 1);
			for (let r = 0; r < rows; r++) {
				const rise = (r * gap) / H;
				if (rise > top) break;
				const y = H - 1 - r * gap;
				const day = week.days[(r + c) % 7];
				let level = day?.level ?? 0;
				// Active days run the full week width, so busy stretches join into long lines; quiet days break them.
				let frac = level === 0 ? 0.3 + 0.45 * hash(c, r) : 0.86 + 0.06 * level;
				if (motion) frac += 0.09 * Math.sin(t * 0.6 + r * 0.37 + c * 0.9);
				// Lines nearest the skyline thin out, so each week reads as a soft ridge.
				if (top - rise < 0.06) frac *= 0.55 + 0.45 * ((top - rise) / 0.06);

				if (pointer.k > 0.01) {
					const dx = x0 + colW / 2 - pointer.x;
					const dy = y - pointer.y;
					const d = Math.sqrt(dx * dx + dy * dy);
					if (d < R) {
						const f = (1 - d / R) ** 2 * pointer.k;
						frac += 0.5 * f;
						if (f > 0.25 && level < 3) level += 1;
					}
				}

				const len = Math.max(1, Math.min(1, frac) * colW - (frac >= 1 ? 0 : 1));
				paths[level].rect(x0, y, len, 1);
			}
		}

		for (let i = 0; i < 5; i++) {
			ctx.fillStyle = rgba(i === 4 ? colors.signal : colors.line, ALPHA[i]);
			ctx.fill(paths[i]);
		}
	}

	return {
		resize(w: number, h: number) {
			W = w;
			H = h;
			gap = w < 640 ? 6 : 5;
			// Log scale: one huge week should not flatten the rest of the year into a plain.
			heights = weeks.map((wk) => 0.1 + 0.9 * (Math.log1p(wk.total) / Math.log1p(maxTotal)));
		},
		draw(ctx: CanvasRenderingContext2D, t: number, dt: number) {
			paint(ctx, t, true, dt);
		},
		still(ctx: CanvasRenderingContext2D) {
			paint(ctx, 0, false, 0);
		},
		pointer(x: number, y: number, inside: boolean) {
			pointer.on = inside && x >= 0 && x <= W && y >= -40 && y <= H;
			if (inside) {
				pointer.x = x;
				pointer.y = y;
			}
		},
	};
}

/** The scan-line landscape: one column per week of his GitHub calendar, one line per day. */
export function ContributionTerrain({ days }: { days: ContributionDay[] }) {
	const ref = useRef<HTMLCanvasElement>(null);

	useEffect(() => {
		const canvas = ref.current;
		if (!canvas) return;
		const colors = { line: readToken(canvas, "--color-name"), signal: readToken(canvas, "--color-signal") };
		const scene = terrainScene(toWeeks(days), colors);
		const cleanup = mountScene(canvas, scene, { pointerTarget: canvas.closest("header") });
		canvas.dataset.ready = "";
		return cleanup;
	}, [days]);

	return <canvas ref={ref} className="terrain__canvas" aria-hidden="true" />;
}
