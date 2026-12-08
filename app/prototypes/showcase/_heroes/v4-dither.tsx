"use client";

import { useEffect, useRef } from "react";

/*
 * The portrait as a 1-bit print: an 8x8 Bayer ordered dither in the palette's
 * name colour on the field. It resolves from noise once, then a circle under
 * the pointer shows the real photo.
 */

// Classic 8x8 Bayer matrix, as thresholds in 0..1.
const BAYER = (() => {
	const m = [
		0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30,
		54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23,
		61, 29, 53, 21,
	];
	return Float32Array.from(m, (v) => (v + 0.5) / 64);
})();

const RESOLVE_MS = 1000;
const LENS = 60; // reveal radius in CSS px

function tokenRgb(host: Element, name: string): [number, number, number] {
	const probe = document.createElement("span");
	probe.style.color = `var(${name})`;
	probe.style.display = "none";
	host.appendChild(probe);
	const value = getComputedStyle(probe).color;
	probe.remove();
	const c = document.createElement("canvas");
	c.width = c.height = 1;
	const ctx = c.getContext("2d", { willReadFrequently: true });
	if (!ctx) return [255, 255, 255];
	ctx.fillStyle = value;
	ctx.fillRect(0, 0, 1, 1);
	const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
	return [r, g, b];
}

const smooth = (a: number, b: number, x: number) => {
	const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
	return t * t * (3 - 2 * t);
};

const luma = ([r, g, b]: [number, number, number]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

/** object-fit: cover with an object-position, as a source rect. */
function coverRect(iw: number, ih: number, w: number, h: number, px = 0.45, py = 0.3) {
	const s = Math.max(w / iw, h / ih);
	const sw = w / s;
	const sh = h / s;
	return { sx: (iw - sw) * px, sy: (ih - sh) * py, sw, sh };
}

export function DitherPortrait({ src }: { src: string }) {
	const boxRef = useRef<HTMLDivElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);

	useEffect(() => {
		const box = boxRef.current;
		const canvas = canvasRef.current;
		const hero = box?.closest(".hero");
		const ctx = canvas?.getContext("2d");
		if (!box || !canvas || !hero || !ctx) return;

		const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		const ink = tokenRgb(hero, "--color-name");
		// On a dark field the dots print the light; on a light field they print the dark.
		const printLight = luma(ink) > luma(tokenRgb(hero, "--color-field"));

		const img = new Image();
		img.decoding = "async";
		img.src = src;

		const small = document.createElement("canvas");
		const sctx = small.getContext("2d", { willReadFrequently: true });
		if (!sctx) return;

		let cols = 0;
		let rows = 0;
		let cell = 1; // device px per dither cell
		let tone = new Float32Array(0); // 0..1 per cell, after the print curve
		let noise = new Float32Array(0);
		let frame: ImageData | null = null;
		let start = 0;
		let resolved = reduce;
		let raf = 0;
		let visible = true;
		let ready = false;
		const lens = { x: 0, y: 0, r: 0, target: 0 };

		const sample = () => {
			if (!ready) return;
			small.width = cols;
			small.height = rows;
			sctx.imageSmoothingQuality = "high";
			const { sx, sy, sw, sh } = coverRect(img.naturalWidth, img.naturalHeight, cols, rows);
			sctx.drawImage(img, sx, sy, sw, sh, 0, 0, cols, rows);
			const data = sctx.getImageData(0, 0, cols, rows).data;
			tone = new Float32Array(cols * rows);
			noise = new Float32Array(cols * rows);
			for (let i = 0; i < cols * rows; i++) {
				// The vignette is dithered too, so the print stays 1-bit to its edge: the sides soften
				// and the print thins out before the name's second line.
				const u = (i % cols) / cols;
				const v = Math.floor(i / cols) / rows;
				const d = Math.hypot((u - 0.5) / 0.5, (v - 0.44) / 0.44);
				const fade = (1 - smooth(0.6, 1, d)) * (1 - smooth(0.46, 0.8, v));
				const l = (0.2126 * data[i * 4] + 0.7152 * data[i * 4 + 1] + 0.0722 * data[i * 4 + 2]) / 255;
				// A print curve: lift the face, press the dark wall down so it reads as space.
				// Printing dark ink on a light field, lift the shadows so the wall stays open.
				const c = Math.min(1, Math.max(0, (l - 0.5) * 1.35 + 0.53));
				tone[i] = (printLight ? c ** 1.15 : 1 - c ** 0.6) * fade;
				noise[i] = Math.random();
			}
			frame = new ImageData(cols, rows);
		};

		const dither = (k: number) => {
			if (!frame) return;
			const px = frame.data;
			const [r, g, b] = ink;
			for (let y = 0; y < rows; y++) {
				for (let x = 0; x < cols; x++) {
					const i = y * cols + x;
					const ordered = BAYER[(y & 7) * 8 + (x & 7)];
					const threshold = k >= 1 ? ordered : noise[i] + (ordered - noise[i]) * k;
					const on = tone[i] > threshold;
					px[i * 4] = r;
					px[i * 4 + 1] = g;
					px[i * 4 + 2] = b;
					px[i * 4 + 3] = on ? 255 : 0;
				}
			}
			sctx.putImageData(frame, 0, 0);
		};

		const paint = () => {
			ctx.setTransform(1, 0, 0, 1, 0, 0);
			ctx.clearRect(0, 0, canvas.width, canvas.height);
			if (!ready) return;
			ctx.imageSmoothingEnabled = false;
			ctx.drawImage(small, 0, 0, cols * cell, rows * cell);
			if (lens.r > 0.5) {
				const dpr = canvas.width / box.clientWidth;
				ctx.save();
				ctx.beginPath();
				ctx.arc(lens.x * dpr, lens.y * dpr, lens.r * dpr, 0, Math.PI * 2);
				ctx.clip();
				ctx.imageSmoothingEnabled = true;
				const { sx, sy, sw, sh } = coverRect(img.naturalWidth, img.naturalHeight, canvas.width, canvas.height);
				ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
				ctx.restore();
			}
		};

		const tick = (t: number) => {
			raf = 0;
			let again = false;
			if (!resolved) {
				if (!start) start = t;
				const p = Math.min(1, (t - start) / RESOLVE_MS);
				const k = 1 - (1 - p) ** 3;
				dither(k);
				if (p >= 1) resolved = true;
				else again = true;
			}
			if (reduce) lens.r = lens.target;
			else {
				lens.r += (lens.target - lens.r) * 0.22;
				if (Math.abs(lens.target - lens.r) < 0.3) lens.r = lens.target;
				else again = true;
			}
			paint();
			if (again && visible && !document.hidden) raf = requestAnimationFrame(tick);
		};

		const kick = () => {
			if (!raf && visible && !document.hidden) raf = requestAnimationFrame(tick);
		};

		const layout = () => {
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			const w = box.clientWidth;
			const h = box.clientHeight;
			canvas.width = Math.round(w * dpr);
			canvas.height = Math.round(h * dpr);
			// Whole device pixels per cell keep the grid crisp.
			cell = Math.max(1, Math.round((w < 360 ? 2 : 3) * dpr));
			cols = Math.ceil(canvas.width / cell);
			rows = Math.ceil(canvas.height / cell);
			sample();
			dither(resolved ? 1 : 0);
			paint();
		};

		const ro = new ResizeObserver(layout);
		ro.observe(box);

		img.onload = () => {
			ready = true;
			layout();
			box.setAttribute("data-ready", "");
			if (!reduce) kick();
		};

		// The h1 sits over the picture, so listen on the hero and test the box.
		const onMove = (e: PointerEvent) => {
			if (e.pointerType === "touch") return;
			const rect = box.getBoundingClientRect();
			const x = e.clientX - rect.left;
			const y = e.clientY - rect.top;
			const inside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;
			lens.x = x;
			lens.y = y;
			lens.target = inside ? LENS : 0;
			kick();
		};
		const onLeave = () => {
			lens.target = 0;
			kick();
		};
		hero.addEventListener("pointermove", onMove as EventListener, { passive: true });
		hero.addEventListener("pointerleave", onLeave);

		const io = new IntersectionObserver(([entry]) => {
			visible = entry.isIntersecting;
			if (visible) kick();
		});
		io.observe(box);
		const onVisibility = () => {
			if (!document.hidden) kick();
		};
		document.addEventListener("visibilitychange", onVisibility);

		return () => {
			cancelAnimationFrame(raf);
			ro.disconnect();
			io.disconnect();
			img.onload = null;
			hero.removeEventListener("pointermove", onMove as EventListener);
			hero.removeEventListener("pointerleave", onLeave);
			document.removeEventListener("visibilitychange", onVisibility);
		};
	}, [src]);

	return (
		<div className="hero4__art" ref={boxRef} aria-hidden="true">
			<canvas className="hero4__canvas" ref={canvasRef} />
		</div>
	);
}
