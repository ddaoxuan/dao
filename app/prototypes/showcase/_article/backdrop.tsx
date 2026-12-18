"use client";

import { useEffect, useRef, useState } from "react";

import { tokenRgb } from "../_hero/shapes";

/** Prototype: ?bg= picks the paper behind notes and project pages. Remove the losers once one is picked. */
export const BACKDROPS = [
	["0", "plain"],
	["1", "dot grid"],
	["2", "halftone margins"],
	["3", "dotted contours"],
	["4", "cursor field"],
] as const;
type Backdrop = (typeof BACKDROPS)[number][0];

const PITCH = 22;
/** Half the reading column plus a little air: the patterns stay out of the text. */
const COLUMN = 360;

const smooth = (a: number, b: number, x: number) => {
	const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
	return t * t * (3 - 2 * t);
};

/** A tile of the page's width, drawn once and repeated down the page as a background image. */
function tile(width: number, height: number, ink: string, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void) {
	const dpr = Math.min(window.devicePixelRatio || 1, 2);
	const canvas = document.createElement("canvas");
	canvas.width = Math.round(width * dpr);
	canvas.height = Math.round(height * dpr);
	const ctx = canvas.getContext("2d");
	if (!ctx) return "";
	ctx.scale(dpr, dpr);
	ctx.fillStyle = ink;
	draw(ctx, width, height);
	return `url(${canvas.toDataURL("image/png")})`;
}

/** Dots that grow from nothing beside the text to a coarse halftone at the page's edges. */
function halftone(ctx: CanvasRenderingContext2D, w: number, h: number) {
	const cx = w / 2;
	ctx.beginPath();
	for (let y = PITCH / 2; y < h; y += PITCH)
		for (let x = PITCH / 2; x < w; x += PITCH) {
			const r = 4.2 * smooth(COLUMN, COLUMN + 380, Math.abs(x - cx)) ** 1.4;
			if (r < 0.35) continue;
			ctx.moveTo(x + r, y);
			ctx.arc(x, y, r, 0, Math.PI * 2);
		}
	ctx.fill();
}

/** A contour map in dots: a smooth field that repeats every tile, so the tiles meet without a seam. */
function contours(ctx: CanvasRenderingContext2D, w: number, h: number) {
	const waves = [
		[0.0061, 2, 0.4, 1],
		[0.0037, 1, 2.1, 0.8],
		[0.0094, 3, 4.4, 0.45],
		[0.0023, 4, 1.3, 0.35],
	];
	const field = (x: number, y: number) =>
		waves.reduce((sum, [kx, m, phase, amp]) => sum + amp * Math.sin(kx * x + (Math.PI * 2 * m * y) / h + phase), 0);
	const cx = w / 2;
	const step = 2;
	const levels = 3.2;
	const index: number[] = [];
	ctx.beginPath();
	for (let y = 0; y < h; y += step)
		for (let x = 0; x < w; x += step) {
			const v = field(x, y) * levels;
			// Distance to the nearest contour in pixels: how far off the level, over how steep the field is here.
			const gx = (field(x + 1, y) - field(x - 1, y)) * levels * 0.5;
			const gy = (field(x, y + 1) - field(x, y - 1)) * levels * 0.5;
			const off = Math.abs(v - Math.round(v)) / Math.max(1e-4, Math.hypot(gx, gy));
			if (off > 0.7) continue;
			// Fewer lines beside the text: there, only every other level.
			const level = Math.round(v);
			const margin = smooth(COLUMN - 40, COLUMN + 160, Math.abs(x - cx));
			if (margin < 0.5 && level % 2 !== 0) continue;
			const r = level % 4 === 0 ? 1.05 : 0.7;
			index.push(x, y, r * (0.55 + 0.45 * margin));
		}
	for (let i = 0; i < index.length; i += 3) {
		ctx.moveTo(index[i] + index[i + 2], index[i + 1]);
		ctx.arc(index[i], index[i + 1], index[i + 2], 0, Math.PI * 2);
	}
	ctx.fill();
}

/** A fixed grid of fine dots; the ones near the pointer swell and take the accent. */
function cursorField(canvas: HTMLCanvasElement, quiet: string, signal: string) {
	const ctx = canvas.getContext("2d");
	if (!ctx) return () => {};
	const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	const reach = 150;
	let raf = 0;
	let mx = -9999;
	let my = -9999;
	const draw = () => {
		raf = 0;
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		const w = canvas.clientWidth;
		const h = canvas.clientHeight;
		if (canvas.width !== Math.round(w * dpr)) canvas.width = Math.round(w * dpr);
		if (canvas.height !== Math.round(h * dpr)) canvas.height = Math.round(h * dpr);
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		ctx.clearRect(0, 0, w, h);
		// The grid is pinned to the page, so it scrolls with the text.
		const oy = -(window.scrollY % PITCH);
		const lit: [number, number, number][] = [];
		ctx.fillStyle = quiet;
		ctx.beginPath();
		for (let y = oy + PITCH / 2; y < h; y += PITCH)
			for (let x = PITCH / 2; x < w; x += PITCH) {
				const d = Math.hypot(x - mx, y - my);
				const k = d < reach ? (1 - d / reach) ** 2 : 0;
				if (k > 0.25) {
					lit.push([x, y, 0.8 + k * 2.2]);
					continue;
				}
				const r = 0.8 + k * 2.2;
				ctx.moveTo(x + r, y);
				ctx.arc(x, y, r, 0, Math.PI * 2);
			}
		ctx.fill();
		ctx.fillStyle = signal;
		ctx.beginPath();
		for (const [x, y, r] of lit) {
			ctx.moveTo(x + r, y);
			ctx.arc(x, y, r, 0, Math.PI * 2);
		}
		ctx.fill();
	};
	const ask = () => {
		if (!raf) raf = requestAnimationFrame(draw);
	};
	const onMove = (e: PointerEvent) => {
		if (e.pointerType !== "mouse") return;
		const rect = canvas.getBoundingClientRect();
		mx = e.clientX - rect.left;
		my = e.clientY - rect.top;
		ask();
	};
	const onLeave = () => {
		mx = my = -9999;
		ask();
	};
	draw();
	window.addEventListener("scroll", ask, { passive: true });
	window.addEventListener("resize", ask);
	if (!still) {
		window.addEventListener("pointermove", onMove, { passive: true });
		document.documentElement.addEventListener("pointerleave", onLeave);
	}
	return () => {
		cancelAnimationFrame(raf);
		window.removeEventListener("scroll", ask);
		window.removeEventListener("resize", ask);
		window.removeEventListener("pointermove", onMove);
		document.documentElement.removeEventListener("pointerleave", onLeave);
	};
}

export function Backdrop() {
	const boxRef = useRef<HTMLDivElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const [bg, setBg] = useState<Backdrop>("0");

	useEffect(() => {
		const given = new URLSearchParams(window.location.search).get("bg");
		const found = BACKDROPS.find(([id]) => id === given);
		if (found) setBg(found[0]);
	}, []);

	useEffect(() => {
		const box = boxRef.current;
		if (!box || bg === "0" || bg === "1") return;
		const rgb = (name: string) => `rgb(${tokenRgb(box, name).join(" ")})`;
		if (bg === "4") {
			const canvas = canvasRef.current;
			return canvas ? cursorField(canvas, rgb("--color-rule"), rgb("--color-accent")) : undefined;
		}
		const paint = () => {
			const width = box.clientWidth;
			box.style.backgroundImage = bg === "2" ? tile(width, PITCH * 8, rgb("--color-rule"), halftone) : tile(width, 960, rgb("--color-quiet"), contours);
		};
		paint();
		let last = box.clientWidth;
		const ro = new ResizeObserver(() => {
			if (box.clientWidth !== last) {
				last = box.clientWidth;
				paint();
			}
		});
		ro.observe(box);
		return () => {
			ro.disconnect();
			box.style.backgroundImage = "";
		};
	}, [bg]);

	if (bg === "0") return null;
	return (
		<div className="backdrop" data-bg={bg} ref={boxRef} aria-hidden="true">
			{bg === "4" ? <canvas className="backdrop__canvas" ref={canvasRef} /> : null}
		</div>
	);
}
