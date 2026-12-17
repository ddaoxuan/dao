import { tokenRgb } from "../_hero/shapes";

export type Inks = { ink: string; quiet: string; rule: string; signal: string };

export type Scene = {
	/** Called with the canvas size in CSS pixels, before the first frame and after every resize. */
	resize: (w: number, h: number) => void;
	/** Draw one frame. Return true to be called again on the next one. `dt` is 0 for a repaint. */
	frame: (ctx: CanvasRenderingContext2D, dt: number, time: number) => boolean;
};

export type Stage = { kick: () => void; destroy: () => void };

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function readInks(host: Element): Inks {
	const css = (name: string) => `rgb(${tokenRgb(host, name).join(" ")})`;
	return {
		ink: css("--color-night-ink"),
		quiet: css("--color-night-quiet"),
		rule: css("--color-night-rule"),
		signal: css("--color-signal"),
	};
}

/**
 * Runs one canvas: sizes it to its box, hands the scene the palette's colours, and only asks for
 * frames while the canvas is on screen, the tab is visible and the scene still has something moving.
 */
export function runStage(canvas: HTMLCanvasElement, make: (inks: Inks, kick: () => void) => Scene): Stage {
	const ctx = canvas.getContext("2d");
	if (!ctx) return { kick: () => {}, destroy: () => {} };
	let raf = 0;
	let last = 0;
	let visible = false;

	const paint = (dt: number, time: number) => {
		const dpr = canvas.width / Math.max(1, canvas.clientWidth);
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
		return scene.frame(ctx, dt, time);
	};
	const loop = (now: number) => {
		raf = 0;
		const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
		last = now;
		if (paint(dt, now / 1000) && visible && !document.hidden) raf = requestAnimationFrame(loop);
		else last = 0;
	};
	const kick = () => {
		if (!raf && visible && !document.hidden) raf = requestAnimationFrame(loop);
	};
	const scene = make(readInks(canvas), kick);

	const resize = () => {
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		canvas.width = Math.round(canvas.clientWidth * dpr);
		canvas.height = Math.round(canvas.clientHeight * dpr);
		scene.resize(canvas.clientWidth, canvas.clientHeight);
		paint(0, performance.now() / 1000);
	};
	const ro = new ResizeObserver(resize);
	ro.observe(canvas);
	const io = new IntersectionObserver(
		([entry]) => {
			visible = entry.isIntersecting;
			if (visible) kick();
			else {
				cancelAnimationFrame(raf);
				raf = 0;
				last = 0;
			}
		},
		{ rootMargin: "40px" },
	);
	io.observe(canvas);
	const onVisibility = () => kick();
	document.addEventListener("visibilitychange", onVisibility);

	return {
		kick,
		destroy: () => {
			cancelAnimationFrame(raf);
			ro.disconnect();
			io.disconnect();
			document.removeEventListener("visibilitychange", onVisibility);
		},
	};
}

/** Decode base64. atob skips the spaces left in the data. */
export function bytes(base64: string) {
	const raw = atob(base64);
	const out = new Uint8Array(raw.length);
	for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
	return out;
}

/** Add a dot to the current path. */
export function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
	ctx.moveTo(x + r, y);
	ctx.arc(x, y, r, 0, Math.PI * 2);
}
