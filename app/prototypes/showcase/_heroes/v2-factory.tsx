"use client";

import { useEffect, useRef } from "react";

import { type Rgb, mountScene, readToken, rgba } from "./v1-canvas";

/** The stations a change passes through, left to right. CI can send a card back to the agent. */
export const STATIONS = ["spec", "agent", "PR", "CI", "review", "merge"] as const;
const AGENT = 1;
const CI = 3;
const MERGE = STATIONS.length - 1;

type Card = {
	id: number;
	x: number;
	/** The station it is heading to (or sitting at, while dwelling). */
	next: number;
	mode: "move" | "dwell" | "back" | "done";
	/** Seconds left in the current dwell or fade. */
	wait: number;
	/** Progress 0..1 along the return loop, CI to agent. */
	back: number;
	retries: number;
	failed: number;
	passed: boolean;
	alpha: number;
	bars: [number, number];
};

type Colors = { field: Rgb; ink: Rgb; signal: Rgb };

/** Small deterministic random, so the reduced-motion still is the same every load. */
function rng(seed: number) {
	let s = seed >>> 0;
	return () => {
		s = (s * 1664525 + 1013904223) >>> 0;
		return s / 4294967296;
	};
}

/** `trackAt` returns the rail's y in canvas pixels, or null to fall back to a fixed share of the height. */
function factoryScene(colors: Colors, trackAt: () => number | null) {
	let W = 0;
	let H = 0;
	let narrow = false;
	let track = 0;
	/** How far the return loop sits from the rail; negative runs it above. */
	let loopDrop = 0;
	let stations: number[] = [];
	let cardW = 30;
	let cardH = 20;
	let speed = 52;
	let maxCards = 9;
	let cards: Card[] = [];
	let nextId = 0;
	let spawnIn = 0;
	let random = rng(7);

	const dwell = () => 0.7 + random() * 0.9;
	const gapNeeded = () => cardW + (narrow ? 8 : 14);

	function reset() {
		cards = [];
		nextId = 0;
		spawnIn = 0;
		random = rng(7);
	}

	/** Runs the line forward a while so it opens mid-shift, not empty. */
	function warm() {
		reset();
		for (let i = 0; i < 40 * 30; i++) step(1 / 30);
	}

	function spawn() {
		const r = random();
		cards.push({
			id: nextId++,
			x: -cardW,
			next: 0,
			mode: "move",
			wait: 0,
			back: 0,
			// About a third of the changes fail CI once and go back to the agent; a few twice.
			retries: r < 0.12 ? 2 : r < 0.38 ? 1 : 0,
			failed: 0,
			passed: false,
			alpha: 0,
			bars: [0.45 + random() * 0.3, 0.25 + random() * 0.3],
		});
	}

	/** The nearest card ahead on the main track, if any. */
	function ahead(card: Card): Card | undefined {
		let best: Card | undefined;
		for (const o of cards) {
			if (o === card || o.mode === "back" || o.mode === "done" || o.x <= card.x) continue;
			if (!best || o.x < best.x) best = o;
		}
		return best;
	}

	function clearAt(x: number, self?: Card): boolean {
		return cards.every((o) => o === self || o.mode === "back" || o.mode === "done" || Math.abs(o.x - x) >= gapNeeded());
	}

	function step(dt: number) {
		spawnIn -= dt;
		const live = cards.filter((c) => c.mode !== "done").length;
		if (spawnIn <= 0 && live < maxCards && clearAt(-cardW)) {
			spawn();
			spawnIn = 2.2 + random() * 1.6;
		}

		for (const card of cards) {
			if (card.mode !== "done") card.alpha = Math.min(1, card.alpha + dt * 1.5);
			switch (card.mode) {
				case "move": {
					const target = stations[card.next];
					const lead = ahead(card);
					const limit = lead ? lead.x - gapNeeded() : Number.POSITIVE_INFINITY;
					card.x = Math.min(card.x + speed * dt, target, Math.max(card.x, limit));
					if (card.x >= target) {
						card.mode = "dwell";
						card.wait = card.next === CI ? dwell() + 0.4 : dwell();
					}
					break;
				}
				case "dwell": {
					card.wait -= dt;
					if (card.wait > 0) break;
					if (card.next === CI && card.failed < card.retries) {
						card.failed += 1;
						card.mode = "back";
						card.back = 0;
						break;
					}
					if (card.next === CI) card.passed = true;
					if (card.next === MERGE) {
						card.mode = "done";
						card.wait = 0.9;
						break;
					}
					card.next += 1;
					card.mode = "move";
					break;
				}
				case "back": {
					const length = loopLength();
					card.back = Math.min(1, card.back + (speed * 1.15 * dt) / length);
					const hold = 1 - (cardH * 0.9) / length;
					if (card.back >= hold && !clearAt(stations[AGENT], card)) card.back = hold;
					else if (card.back >= 1) {
						card.x = stations[AGENT];
						card.next = AGENT;
						card.mode = "dwell";
						card.wait = dwell();
					}
					break;
				}
				case "done": {
					card.wait -= dt;
					card.x += speed * 0.6 * dt;
					card.alpha = Math.max(0, card.wait / 0.9);
					break;
				}
			}
		}
		cards = cards.filter((c) => !(c.mode === "done" && c.wait <= 0));
	}

	/** The return loop: off the rail at CI, back along a second rail, onto the rail at the agent. */
	function loopLength() {
		return Math.abs(loopDrop) * 2 + (stations[CI] - stations[AGENT]);
	}
	function loopPoint(p: number): [number, number] {
		const a = stations[AGENT];
		const c = stations[CI];
		const drop = Math.abs(loopDrop);
		const s = Math.sign(loopDrop);
		const d = p * loopLength();
		if (d < drop) return [c, track + s * d];
		if (d < drop + (c - a)) return [c - (d - drop), track + loopDrop];
		return [a, track + s * (drop - (d - drop - (c - a)))];
	}

	function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
		ctx.beginPath();
		ctx.moveTo(x + r, y);
		ctx.arcTo(x + w, y, x + w, y + h, r);
		ctx.arcTo(x + w, y + h, x, y + h, r);
		ctx.arcTo(x, y + h, x, y, r);
		ctx.arcTo(x, y, x + w, y, r);
		ctx.closePath();
	}

	function paint(ctx: CanvasRenderingContext2D) {
		if (!W) return;
		const { ink, field, signal } = colors;

		// Rails: the main conveyor and the dashed return loop under it.
		ctx.fillStyle = rgba(ink, 0.16);
		ctx.fillRect(0, Math.round(track), W, 1);
		ctx.strokeStyle = rgba(ink, 0.12);
		ctx.lineWidth = 1;
		ctx.setLineDash([3, 4]);
		ctx.beginPath();
		const a = Math.round(stations[AGENT]) + 0.5;
		const c = Math.round(stations[CI]) + 0.5;
		const low = Math.round(track + loopDrop) + 0.5;
		const s = Math.sign(loopDrop);
		ctx.moveTo(c, track + 6 * s);
		ctx.lineTo(c, low - 6 * s);
		ctx.arcTo(c, low, c - 6, low, 6);
		ctx.lineTo(a + 6, low);
		ctx.arcTo(a, low, a, low - 6 * s, 6);
		ctx.lineTo(a, track + 6 * s);
		ctx.stroke();
		ctx.setLineDash([]);

		// Stations: a tick either side of the dwell spot and a small mono label set into the rail.
		ctx.font = `${narrow ? 9 : 10.5}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
		ctx.textAlign = "left";
		ctx.textBaseline = "middle";
		const y = Math.round(track);
		stations.forEach((x, i) => {
			const sx = Math.round(x);
			const tick = narrow ? 3 : 5;
			ctx.fillStyle = rgba(ink, 0.24);
			ctx.fillRect(sx, y - cardH / 2 - 2 - tick, 1, tick);
			ctx.fillRect(sx, y + cardH / 2 + 3, 1, tick);
			const label = STATIONS[i];
			const lx = sx + cardW / 2 + (narrow ? 4 : 8);
			const lw = ctx.measureText(label).width;
			ctx.fillStyle = rgba(field, 1);
			ctx.fillRect(lx - 4, y - 6, lw + 8, 13);
			ctx.fillStyle = rgba(ink, 0.32);
			ctx.fillText(label, lx, y + 1);
		});

		// Cards, drawn last so they sit over the rails.
		for (const card of cards) {
			let x = card.x;
			let y = track;
			if (card.mode === "back") [x, y] = loopPoint(card.back);
			const left = Math.round(x - cardW / 2) + 0.5;
			const top = Math.round(y - cardH / 2) + 0.5;
			const k = card.alpha;
			const failing = card.mode === "dwell" && card.next === CI && card.failed < card.retries;

			roundRect(ctx, left, top, cardW, cardH, narrow ? 3 : 4);
			ctx.fillStyle = rgba(field, k);
			ctx.fill();
			ctx.fillStyle = rgba(ink, 0.05 * k);
			ctx.fill();
			ctx.strokeStyle = failing ? rgba(signal, 0.55 * k) : rgba(ink, 0.3 * k);
			ctx.stroke();

			const pad = narrow ? 4 : 6;
			const inner = cardW - pad * 2;
			ctx.fillStyle = rgba(ink, 0.26 * k);
			ctx.fillRect(left + pad - 0.5, top + cardH * 0.36, Math.round(inner * card.bars[0]), 1);
			ctx.fillRect(left + pad - 0.5, top + cardH * 0.62, Math.round(inner * card.bars[1]), 1);
			if (card.passed) {
				ctx.fillStyle = rgba(signal, 0.6 * k);
				ctx.fillRect(left + cardW - pad - 2.5, top + cardH * 0.36 - 0.5, 2, 2);
			}
		}
	}

	return {
		resize(w: number, h: number) {
			W = w;
			H = h;
			narrow = w < 640;
			cardW = narrow ? 22 : 30;
			cardH = narrow ? 15 : 20;
			speed = narrow ? 34 : 52;
			maxCards = narrow ? 5 : 9;
			// Wide: the rail runs in the gap between the two lines of the name, the loop dips behind line two.
			// Narrow: that gap is too thin, so the rail runs along the foot of the hero and loops above.
			track = Math.round(narrow ? H - 36 : (trackAt() ?? H * 0.36));
			loopDrop = narrow ? -24 : 44;
			const left = narrow ? 24 : Math.max(64, W * 0.06);
			// Leave room on the right for the last label, which sits after its station.
			const right = narrow ? 64 : left;
			stations = STATIONS.map((_, i) => left + ((W - left - right) * i) / (STATIONS.length - 1));
			warm();
		},
		draw(ctx: CanvasRenderingContext2D, _t: number, dt: number) {
			if (dt > 0) step(dt);
			paint(ctx);
		},
		still(ctx: CanvasRenderingContext2D) {
			paint(ctx);
		},
	};
}

/** A quiet software factory behind the name: spec cards ride a rail through agent, PR, CI, review and merge. */
export function FactoryLine() {
	const ref = useRef<HTMLCanvasElement>(null);

	useEffect(() => {
		const canvas = ref.current;
		if (!canvas) return;
		const colors = {
			field: readToken(canvas, "--color-field"),
			ink: readToken(canvas, "--color-name"),
			signal: readToken(canvas, "--color-signal"),
		};
		const header = canvas.closest("header");
		const line1 = header?.querySelector(".hero__line--1 > span") ?? null;
		const line2 = header?.querySelector(".hero__line--2 > span") ?? null;
		// The rail runs in the gap between the two lines of the name: just above where line two's box starts.
		const trackAt = () => {
			if (!line2) return null;
			const box = canvas.getBoundingClientRect();
			const size = Number.parseFloat(getComputedStyle(line2).fontSize) || 0;
			return line2.getBoundingClientRect().top - box.top - size * 0.015;
		};
		const cleanup = mountScene(canvas, factoryScene(colors, trackAt), { observe: [line1, line2] });
		canvas.dataset.ready = "";
		return cleanup;
	}, []);

	return <canvas ref={ref} className="factory__canvas" aria-hidden="true" />;
}
