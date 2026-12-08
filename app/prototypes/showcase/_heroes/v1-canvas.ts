/**
 * The canvas plumbing shared by hero variants 1 and 2: palette colours read at runtime,
 * DPR-aware sizing, and a frame loop that only runs while the canvas is on screen.
 */

export type Rgb = { r: number; g: number; b: number };

/** Resolves a palette token (e.g. "--color-name") to rgb, through a probe element and a 1px canvas. */
export function readToken(host: Element, token: string): Rgb {
	const probe = document.createElement("span");
	probe.style.cssText = `position:absolute;visibility:hidden;color:var(${token})`;
	host.appendChild(probe);
	const css = getComputedStyle(probe).color;
	probe.remove();
	const px = document.createElement("canvas");
	px.width = px.height = 1;
	const ctx = px.getContext("2d", { willReadFrequently: true });
	if (!ctx) return { r: 128, g: 128, b: 128 };
	ctx.fillStyle = css;
	ctx.fillRect(0, 0, 1, 1);
	const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
	return { r, g, b };
}

export function rgba({ r, g, b }: Rgb, a: number): string {
	return `rgba(${r},${g},${b},${a.toFixed(3)})`;
}

/** Relative luminance, 0 (black) to 1 (white). Used to tell a light field from a dark one. */
export function luminance({ r, g, b }: Rgb): number {
	return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

export type Scene = {
	/** Called on mount and on every resize, with CSS pixel size. */
	resize(width: number, height: number): void;
	/** Draws one frame. `t` is seconds since start, `dt` the step. */
	draw(ctx: CanvasRenderingContext2D, t: number, dt: number): void;
	/** Reduced motion: draw this one frame and stop. Defaults to draw(ctx, 0, 0). */
	still?(ctx: CanvasRenderingContext2D): void;
	pointer?(x: number, y: number, inside: boolean): void;
};

/**
 * Mounts a scene on a canvas. Sizing follows the canvas's CSS box (ResizeObserver), DPR capped at 2.
 * The loop runs only while the canvas intersects the viewport and the tab is visible.
 * Under prefers-reduced-motion it draws one still frame per resize and never loops.
 * Returns the cleanup.
 */
export function mountScene(
	canvas: HTMLCanvasElement,
	scene: Scene,
	options: { pointerTarget?: HTMLElement | null; observe?: (Element | null)[] } = {},
): () => void {
	const ctx = canvas.getContext("2d");
	if (!ctx) return () => {};
	const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

	let width = 0;
	let height = 0;
	let raf = 0;
	let onScreen = false;
	let last = 0;
	let clock = 0;

	const paintStill = () => {
		ctx.setTransform(1, 0, 0, 1, 0, 0);
		ctx.clearRect(0, 0, canvas.width, canvas.height);
		ctx.setTransform(canvas.width / Math.max(width, 1), 0, 0, canvas.height / Math.max(height, 1), 0, 0);
		if (scene.still) scene.still(ctx);
		else scene.draw(ctx, 0, 0);
	};

	const frame = (now: number) => {
		raf = 0;
		const dt = last ? Math.min((now - last) / 1000, 0.1) : 1 / 60;
		last = now;
		clock += dt;
		ctx.setTransform(1, 0, 0, 1, 0, 0);
		ctx.clearRect(0, 0, canvas.width, canvas.height);
		ctx.setTransform(canvas.width / Math.max(width, 1), 0, 0, canvas.height / Math.max(height, 1), 0, 0);
		scene.draw(ctx, clock, dt);
		schedule();
	};

	const running = () => onScreen && !document.hidden && !reduce.matches;
	function schedule() {
		if (running() && !raf) raf = requestAnimationFrame(frame);
	}
	const stop = () => {
		if (raf) cancelAnimationFrame(raf);
		raf = 0;
		last = 0;
	};
	const sync = () => {
		if (running()) schedule();
		else {
			stop();
			if (reduce.matches && width) paintStill();
		}
	};

	const resize = (force = false) => {
		const box = canvas.getBoundingClientRect();
		const w = Math.round(box.width);
		const h = Math.round(box.height);
		if (!w || !h || (!force && w === width && h === height)) return;
		width = w;
		height = h;
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		canvas.width = Math.round(w * dpr);
		canvas.height = Math.round(h * dpr);
		scene.resize(w, h);
		if (reduce.matches) paintStill();
		else if (!raf) {
			// Paint immediately so a resize never shows a blank canvas, then let the loop take over.
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			scene.draw(ctx, clock, 0);
		}
	};

	// Other elements the scene lays itself out against (e.g. the name) re-run the layout when they move.
	const ro = new ResizeObserver(() => resize(true));
	ro.observe(canvas);
	for (const el of options.observe ?? []) if (el) ro.observe(el);
	let alive = true;
	document.fonts?.ready.then(() => alive && resize(true));
	const io = new IntersectionObserver(([entry]) => {
		onScreen = entry.isIntersecting;
		sync();
	});
	io.observe(canvas);
	document.addEventListener("visibilitychange", sync);
	reduce.addEventListener("change", sync);

	const target = options.pointerTarget ?? canvas.parentElement;
	const move = (e: PointerEvent) => {
		if (!scene.pointer || e.pointerType === "touch") return;
		const box = canvas.getBoundingClientRect();
		scene.pointer(e.clientX - box.left, e.clientY - box.top, true);
	};
	const leave = () => scene.pointer?.(0, 0, false);
	target?.addEventListener("pointermove", move, { passive: true });
	target?.addEventListener("pointerleave", leave);

	return () => {
		alive = false;
		stop();
		ro.disconnect();
		io.disconnect();
		document.removeEventListener("visibilitychange", sync);
		reduce.removeEventListener("change", sync);
		target?.removeEventListener("pointermove", move);
		target?.removeEventListener("pointerleave", leave);
	};
}
