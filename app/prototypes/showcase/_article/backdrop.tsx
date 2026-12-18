"use client";

import { useEffect, useRef, useState } from "react";

import { mulberry32, tokenRgb } from "../_hero/shapes";

/**
 * Prototype: ?bg= picks the dots behind notes and project pages, in the hero's language: small
 * quiet dots with a few in the accent. They never move on their own, so they don't pull at the
 * reader: they sit on the page and scroll with it, and only part around the pointer, then settle.
 * They keep clear of the text; the contents list sits on a patch of paper. Remove the loser once one is picked.
 */
export const BACKDROPS = [
	["0", "plain"],
	["1", "scatter"],
	["2", "stipple"],
] as const;
type Backdrop = (typeof BACKDROPS)[number][0];
type Mode = Exclude<Backdrop, "0">;

/** Pixels of air kept clear beside the text before dots start to show. */
const PAD = 28;
const REACH = 120;
/** The dots are laid out per square cell, each from its own seed, so a page growing taller never reshuffles them. */
const CELL = 160;
/** Below this the text fills the screen and there are no margins to fill, so nothing is drawn at all. */
const WIDE = "(min-width: 60rem)";

const smooth = (a: number, b: number, x: number) => {
	const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
	return t * t * (3 - 2 * t);
};

function run(canvas: HTMLCanvasElement, mode: Mode, ink: string, signal: string, article: Element) {
	const ctx = canvas.getContext("2d");
	if (!ctx) return () => {};
	const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	let w = 0;
	let h = 0;
	let tall = 0;
	let n = 0;
	// Per dot: its place on the article (x on the screen, y from the article's top), how far the pointer has pushed it, its size and colour.
	let x = new Float32Array(0);
	let y = new Float32Array(0);
	let ox = new Float32Array(0);
	let oy = new Float32Array(0);
	let size = new Float32Array(0);
	let warm = new Uint8Array(0);
	let mx = -9999;
	let my = -9999;
	let raf = 0;
	let last = 0;

	/** The clear band: the text column. The contents list gets a paper backing in CSS instead, so both margins stay full. */
	const band = (): [number, number] => {
		const body = article.querySelector(".article__body") ?? article.querySelector(".article__head");
		const b = body?.getBoundingClientRect();
		return b ? [b.left, b.right] : [0, 0];
	};
	/** How much a dot at screen x shows: nothing over the text, fading in beside it, full in the margins. */
	const shows = (px: number, [left, right]: [number, number]) => {
		const out = px < left ? left - px : px > right ? px - right : -1;
		return out < 0 ? 0 : smooth(PAD, PAD + (mode === "2" ? 420 : 180), out);
	};

	const seed = () => {
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		w = canvas.clientWidth;
		h = canvas.clientHeight;
		tall = (article as HTMLElement).offsetHeight;
		canvas.width = Math.round(w * dpr);
		canvas.height = Math.round(h * dpr);
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		const clear = band();
		const tries = Math.round((CELL * CELL) / (mode === "2" ? 210 : 2600));
		const pts: number[] = [];
		for (let cy = 0; cy * CELL < tall; cy++)
			for (let cx = 0; cx * CELL < w; cx++) {
				const rand = mulberry32(((cx + 1) * 73856093) ^ ((cy + 1) * 19349663) ^ (mode === "2" ? 0x5eed : 0x0dd));
				for (let k = 0; k < tries; k++) {
					const px = (cx + rand()) * CELL;
					const py = (cy + rand()) * CELL;
					const r = rand();
					const s = rand();
					const a = shows(px, clear);
					// The stipple thickens towards the page edges, like the shading in the portrait.
					const keep = mode === "2" ? a ** 1.6 : a > 0.02 ? 1 : 0;
					if (px < w && py < tall && r < keep) pts.push(px, py, s);
				}
			}
		n = pts.length / 3;
		x = new Float32Array(n);
		y = new Float32Array(n);
		ox = new Float32Array(n);
		oy = new Float32Array(n);
		size = new Float32Array(n);
		warm = new Uint8Array(n);
		for (let i = 0; i < n; i++) {
			x[i] = pts[i * 3];
			y[i] = pts[i * 3 + 1];
			const s = pts[i * 3 + 2];
			size[i] = mode === "2" ? 0.7 + s * 0.5 : 0.8 + s * 0.7;
			warm[i] = s > 0.94 ? 1 : 0;
		}
	};

	const frame = (now: number) => {
		raf = 0;
		const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
		last = now;
		const ease = still ? 1 : 1 - Math.exp(-dt * 8);
		const top = article.getBoundingClientRect().top;
		const clear = band();
		let moving = false;
		ctx.clearRect(0, 0, w, h);
		const batches = [0, 1].map(() => [[] as number[], [] as number[], [] as number[]]);
		for (let i = 0; i < n; i++) {
			const px = x[i];
			const py = top + y[i];
			if (py < -REACH || py > h + REACH) {
				ox[i] = oy[i] = 0;
				continue;
			}
			// The pointer parts them, as it parts the face in the hero; then they settle back.
			let tx = 0;
			let ty = 0;
			const dx = px - mx;
			const dy = py - my;
			const d = Math.hypot(dx, dy);
			if (d < REACH && d > 0.01) {
				const k = (1 - d / REACH) ** 2 * 30;
				tx = (dx / d) * k;
				ty = (dy / d) * k;
			}
			ox[i] += (tx - ox[i]) * ease;
			oy[i] += (ty - oy[i]) * ease;
			// Close enough: land exactly, so a page left alone is exactly the page at rest.
			if (Math.abs(tx - ox[i]) + Math.abs(ty - oy[i]) > 0.05) moving = true;
			else {
				ox[i] = tx;
				oy[i] = ty;
			}
			const a = shows(px, clear);
			if (a < 0.02) continue;
			batches[warm[i]][a < 0.45 ? 0 : a < 0.85 ? 1 : 2].push(i);
		}
		// Three strengths, so the dots fade in beside the text without a fill per dot.
		[0, 1].forEach((pass) => {
			ctx.fillStyle = pass ? signal : ink;
			[0.35, 0.7, 1].forEach((strength, b) => {
				ctx.globalAlpha = strength * (pass ? 0.9 : 0.75);
				ctx.beginPath();
				for (const i of batches[pass][b]) {
					const sx = x[i] + ox[i];
					const sy = top + y[i] + oy[i];
					const r = size[i] * (pass ? 1.25 : 1);
					ctx.moveTo(sx + r, sy);
					ctx.arc(sx, sy, r, 0, Math.PI * 2);
				}
				ctx.fill();
			});
		});
		ctx.globalAlpha = 1;
		// Only while dots are still settling after the pointer: no frames at rest.
		if (moving) raf = requestAnimationFrame(frame);
		else last = 0;
	};
	const ask = () => {
		if (!raf) raf = requestAnimationFrame(frame);
	};
	const onMove = (e: PointerEvent) => {
		if (e.pointerType !== "mouse") return;
		mx = e.clientX;
		my = e.clientY;
		ask();
	};
	const onLeave = () => {
		mx = my = -9999;
		ask();
	};
	const reseed = () => {
		seed();
		ask();
	};
	const ro = new ResizeObserver(() => {
		if ((article as HTMLElement).offsetHeight !== tall || canvas.clientWidth !== w) reseed();
	});
	seed();
	ask();
	ro.observe(article);
	window.addEventListener("resize", reseed);
	window.addEventListener("scroll", ask, { passive: true });
	window.addEventListener("pointermove", onMove, { passive: true });
	document.documentElement.addEventListener("pointerleave", onLeave);
	return () => {
		cancelAnimationFrame(raf);
		ro.disconnect();
		window.removeEventListener("resize", reseed);
		window.removeEventListener("scroll", ask);
		window.removeEventListener("pointermove", onMove);
		document.documentElement.removeEventListener("pointerleave", onLeave);
	};
}

export function Backdrop() {
	const boxRef = useRef<HTMLDivElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const [bg, setBg] = useState<Backdrop>("0");
	const [wide, setWide] = useState(false);

	useEffect(() => {
		const given = new URLSearchParams(window.location.search).get("bg");
		const found = BACKDROPS.find(([id]) => id === given);
		if (found) setBg(found[0]);
		const mql = window.matchMedia(WIDE);
		const onChange = () => setWide(mql.matches);
		onChange();
		mql.addEventListener("change", onChange);
		return () => mql.removeEventListener("change", onChange);
	}, []);

	useEffect(() => {
		const box = boxRef.current;
		const canvas = canvasRef.current;
		const article = box?.closest(".article");
		if (bg === "0" || !wide || !box || !canvas || !article) return;
		const rgb = (name: string) => `rgb(${tokenRgb(box, name).join(" ")})`;
		return run(canvas, bg, rgb("--color-quiet"), rgb("--color-accent"), article);
	}, [bg, wide]);

	// No canvas and no listeners on phones and small tablets.
	if (bg === "0" || !wide) return null;
	return (
		<div className="backdrop" data-bg={bg} ref={boxRef} aria-hidden="true">
			<canvas className="backdrop__canvas" ref={canvasRef} />
		</div>
	);
}
