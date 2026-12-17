"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef } from "react";

import { mulberry32, tokenRgb } from "../../_hero/shapes";
import { type Camera, NARROW, SLAB, SLAB_H, type Scene, WIDE, projector, worldTransform } from "./geometry";

/** The lattice the floor dots sit on, in design pixels, and how far a screen throws its light. */
const STEP = 34;
const THROW = 400;

const sceneVars = {
	"--persp": WIDE.perspective,
	"--cx": WIDE.cx,
	"--cy": WIDE.cy,
	"--eye": WIDE.eye,
	"--height": WIDE.height,
	"--npersp": NARROW.perspective,
	"--ncx": NARROW.cx,
	"--ncy": NARROW.cy,
	"--neye": NARROW.eye,
	"--nheight": NARROW.height,
	"--world": worldTransform(WIDE),
	"--nworld": worldTransform(NARROW),
} as CSSProperties;

type Rgb = [number, number, number];
type Dot = { x: number; z: number; base: number; warm: boolean; light: { i: number; k: number; rgb: Rgb }[] };
type Picture = { data: Uint8ClampedArray; w: number; h: number };

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const smooth = (a: number, b: number, v: number) => {
	const t = clamp((v - a) / (b - a));
	return t * t * (3 - 2 * t);
};

/** A screenshot boiled down to a few pixels: the colours its light leaves on the floor. */
function sample(img: HTMLImageElement): Picture | null {
	const w = 40;
	const h = 25;
	const canvas = document.createElement("canvas");
	canvas.width = w;
	canvas.height = h;
	const ctx = canvas.getContext("2d", { willReadFrequently: true });
	if (!ctx || !img.naturalWidth) return null;
	ctx.drawImage(img, 0, 0, w, h);
	return { data: ctx.getImageData(0, 0, w, h).data, w, h };
}

/** The floor: every dot knows which screens light it and in what colour. Only the camera moves after this. */
function buildFloor(scene: Scene, pictures: (Picture | null)[]): Dot[] {
	const rand = mulberry32(11);
	const dots: Dot[] = [];
	const last = scene.places[scene.places.length - 1];
	const back = last.z - 200;
	const x0 = Math.min(...scene.places.map((p) => p.x)) - 1200;
	const x1 = Math.max(...scene.places.map((p) => p.x)) + SLAB.w + 1400;
	for (let z = back; z < 1400; z += STEP) {
		for (let x = x0; x < x1; x += STEP) {
			const light: Dot["light"] = [];
			let open = 1;
			for (let i = 0; i < scene.places.length && open > 0.02; i++) {
				const place = scene.places[i];
				const d = z - place.z;
				if (d <= 0) continue;
				const spread = 20 + d * 0.22;
				const u = (x - place.x) / SLAB.w;
				const edge = spread / SLAB.w;
				const inside = smooth(-edge, edge, u) * smooth(-edge, edge, 1 - u);
				if (inside <= 0.01) continue;
				const picture = pictures[i];
				const k = inside * open * Math.exp(-d / THROW) * smooth(0, 10, d);
				open *= 1 - inside;
				if (!picture || k < 0.01) continue;
				const px = Math.min(picture.w - 1, Math.floor(clamp(u) * picture.w));
				const py = Math.min(picture.h - 1, Math.floor(clamp(1 - d / SLAB_H) * picture.h));
				const o = (py * picture.w + px) * 4;
				light.push({ i, k, rgb: [picture.data[o], picture.data[o + 1], picture.data[o + 2]] });
			}
			dots.push({ x, z, base: 0.6 + rand() * 0.4, warm: rand() < 0.04, light });
		}
	}
	return dots;
}

export function Stage({ palette, style, slabs, children }: { palette: string; style: CSSProperties; slabs: ReactNode; children: ReactNode }) {
	const rootRef = useRef<HTMLDivElement>(null);
	const worldRef = useRef<HTMLDivElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);

	useEffect(() => {
		const root = rootRef.current;
		const world = worldRef.current;
		const canvas = canvasRef.current;
		const ctx = canvas?.getContext("2d");
		if (!root || !world || !canvas || !ctx) return;

		const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		const narrowQuery = window.matchMedia("(max-width: 49.99rem)");
		const entries = [...root.querySelectorAll<HTMLElement>(".b3-entry")];
		const shots = [...root.querySelectorAll<HTMLImageElement>("img[data-sample]")];
		const pictures: (Picture | null)[] = shots.map(() => null);
		const ink = tokenRgb(root, "--color-night-ink");
		const signal = tokenRgb(root, "--color-signal");

		let scene = narrowQuery.matches ? NARROW : WIDE;
		let floor: Dot[] = [];
		let w = 0;
		let h = 0;
		let dpr = 1;
		let unit = 1;
		let left = 0;
		// Where each leader ends in the legend, where it starts on its slab's foot, and whether it runs straight.
		let ends: { x: number; y: number }[] = [];
		let feet: number[] = [];
		let direct: boolean[] = [];
		let raf = 0;
		let last = 0;
		let visible = false;
		let met = false;

		// Camera offsets from rest, in degrees: where they are and where they are heading.
		const now: Camera = { yaw: 0, pitch: 0 };
		const pointer = { x: 0, y: 0 };
		let scroll = 0;
		// Which project is lit, eased per project, and how far the rest have dimmed.
		let lit = -1;
		const glow = scene.places.map(() => 0);
		let dim = 0;

		// The portrait drawing only tips, so the leaders stay plumb over their rails.
		const goal = (): Camera =>
			scene === NARROW ? { yaw: 0, pitch: scroll * 2 } : { yaw: pointer.x * 2.4 + scroll * 1.6, pitch: pointer.y * -1.1 + scroll * 1.2 };

		const railOf = (i: number) => (scene === NARROW ? ends[i].x - 16 - i * 9 : ends[i].x);

		const draw = () => {
			const camera = { yaw: scene.yaw + now.yaw, pitch: scene.pitch + now.pitch };
			const project = projector(scene, camera);
			world.style.transform = worldTransform(camera);

			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			ctx.clearRect(0, 0, w, h);
			const sceneH = scene.height * unit;
			const dotSize = scene === NARROW ? 2.6 : 2.1;

			for (const dot of floor) {
				const p = project({ x: dot.x, y: 0, z: dot.z });
				const sx = left + p.x * unit;
				const sy = p.y * unit;
				if (sx < -4 || sx > w + 4 || sy < 0 || sy > sceneH) continue;
				// The floor fades at the front edge and into the distance.
				const fade = (1 - smooth(0.82, 1, sy / sceneH)) * smooth(0.3, 0.62, p.s);
				let r = ink[0];
				let g = ink[1];
				let b = ink[2];
				if (dot.warm) [r, g, b] = signal;
				let alpha = (dot.warm ? 0.55 : 0.2) * dot.base;
				let total = 0;
				let lr = 0;
				let lg = 0;
				let lb = 0;
				for (const { i, k, rgb } of dot.light) {
					const power = k * (1 - 0.6 * dim * (1 - glow[i])) * (1 + 0.5 * glow[i]);
					const luma = (rgb[0] * 0.3 + rgb[1] * 0.59 + rgb[2] * 0.11) / 255;
					const amount = power * (0.15 + 0.85 * Math.sqrt(luma));
					// Keep the hue of dark pixels: the dot's brightness is carried by alpha and size.
					const lift = 255 / Math.max(90, rgb[0], rgb[1], rgb[2]);
					lr += rgb[0] * lift * amount;
					lg += rgb[1] * lift * amount;
					lb += rgb[2] * lift * amount;
					total += amount;
				}
				if (total > 0) {
					const mix = total / (total + alpha * 0.35);
					r += (lr / total - r) * mix;
					g += (lg / total - g) * mix;
					b += (lb / total - b) * mix;
					alpha = Math.min(1, alpha + total * 1.1);
				}
				alpha *= fade;
				if (alpha < 0.02) continue;
				ctx.fillStyle = `rgba(${r | 0},${g | 0},${b | 0},${alpha.toFixed(3)})`;
				ctx.beginPath();
				ctx.arc(sx, sy, Math.max(0.45, dotSize * p.s * unit * (1 + Math.min(0.5, total * 0.6))), 0, Math.PI * 2);
				ctx.fill();
			}

			// Leader lines: from each slab's foot down to its entry in the legend.
			for (let i = 0; i < scene.places.length; i++) {
				const place = scene.places[i];
				const end = ends[i];
				if (!end) continue;
				const a = project({ x: place.x + SLAB.w * feet[i], y: 0, z: place.z + 6 });
				const ax = left + a.x * unit;
				const ay = a.y * unit;
				// Rails hang in order, so no line ever crosses another.
				const narrow = scene === NARROW;
				const rail = railOf(i);
				const bend = narrow ? sceneH - 4 - i * 9 : sceneH - 35 + i * 9;
				const path: [number, number][] = direct[i] ? [[ax, ay], [rail, narrow ? bend : end.y]] : [[ax, ay], [ax, bend], [rail, bend]];
				path.push([rail, end.y]);
				if (narrow) path.push([end.x - 7, end.y]);
				const on = glow[i];
				const tone = on > 0.5 ? signal : ink;
				ctx.fillStyle = `rgba(${tone[0]},${tone[1]},${tone[2]},${0.6 + on * 0.4})`;
				ctx.beginPath();
				dotted(ctx, path, 5, 0.85 + on * 0.35);
				ctx.fill();
				ctx.fillStyle = `rgb(${signal[0]},${signal[1]},${signal[2]})`;
				ctx.beginPath();
				ctx.arc(path[0][0], path[0][1], 3 + on * 1.2, 0, Math.PI * 2);
				ctx.fill();
			}
		};

		const frame = (time: number) => {
			raf = 0;
			const dt = last ? Math.min(0.05, (time - last) / 1000) : 1 / 60;
			last = time;
			const to = goal();
			const follow = 1 - Math.exp(-dt * 3.2);
			const light = 1 - Math.exp(-dt * 9);
			let moving = 0;
			const ease = (from: number, target: number, k: number) => {
				const next = from + (target - from) * k;
				moving = Math.max(moving, Math.abs(target - next));
				return next;
			};
			now.yaw = ease(now.yaw, to.yaw, follow);
			now.pitch = ease(now.pitch, to.pitch, follow);
			for (let i = 0; i < glow.length; i++) glow[i] = ease(glow[i], i === lit ? 1 : 0, light);
			dim = ease(dim, lit >= 0 ? 1 : 0, light);
			draw();
			if (moving > 0.002 && visible && !document.hidden) raf = requestAnimationFrame(frame);
			else last = 0;
		};
		const kick = () => {
			if (!visible || document.hidden) return;
			if (reduce) {
				for (let i = 0; i < glow.length; i++) glow[i] = i === lit ? 1 : 0;
				dim = lit >= 0 ? 1 : 0;
				draw();
			} else if (!raf) raf = requestAnimationFrame(frame);
		};

		const measure = () => {
			scene = narrowQuery.matches ? NARROW : WIDE;
			const rect = root.getBoundingClientRect();
			dpr = Math.min(window.devicePixelRatio || 1, 2);
			w = rect.width;
			h = rect.height;
			unit = Math.min(w, scene.max) / scene.base;
			left = (w - unit * scene.base) / 2;
			canvas.width = Math.round(w * dpr);
			canvas.height = Math.round(h * dpr);
			ends = entries.map((entry) => {
				const box = entry.getBoundingClientRect();
				return scene === NARROW ? { x: box.left - rect.left, y: box.top - rect.top + 10 } : { x: box.left - rect.left + 1, y: box.top - rect.top - 10 };
			});
			const rest = projector(scene, scene);
			const footX = (i: number, foot: number) => left + rest({ x: scene.places[i].x + SLAB.w * foot, y: 0, z: scene.places[i].z }).x * unit;
			feet = scene.places.map((place) => place.foot);
			// The first slab stands right over its entry, so its line drops straight from the point above.
			if (scene === WIDE) {
				let lo = 0;
				let hi = 1;
				for (let n = 0; n < 24; n++) {
					const mid = (lo + hi) / 2;
					if (footX(0, mid) < ends[0].x) lo = mid;
					else hi = mid;
				}
				feet[0] = lo;
			}
			direct = feet.map((foot, i) => Math.abs(footX(i, foot) - railOf(i)) < 12);
			relight();
		};

		let queued = 0;
		const relight = () => {
			const rest = projector(scene, scene);
			floor = buildFloor(scene, pictures).filter((dot) => {
				const p = rest({ x: dot.x, y: 0, z: dot.z });
				const x = left + p.x * unit;
				return x > -160 && x < w + 160 && p.y > -60 && p.y < scene.height + 120;
			});
			draw();
		};

		const observer = new ResizeObserver(measure);
		observer.observe(root);
		measure();

		const unlisten = shots.map((img, i) => {
			const read = () => {
				pictures[i] = sample(img);
				cancelAnimationFrame(queued);
				queued = requestAnimationFrame(relight);
			};
			if (img.complete && img.naturalWidth) read();
			img.addEventListener("load", read);
			return () => img.removeEventListener("load", read);
		});

		const light = (event: Event) => {
			const host = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-i]") : null;
			const next = host ? Number(host.dataset.i) : -1;
			if (next === lit) return;
			lit = next;
			if (next >= 0) root.dataset.lit = String(next);
			else delete root.dataset.lit;
			kick();
		};
		const unlight = () => {
			lit = -1;
			delete root.dataset.lit;
			pointer.x = 0;
			pointer.y = 0;
			kick();
		};
		const onFocusOut = (event: FocusEvent) => {
			if (!(event.relatedTarget instanceof Node) || !root.contains(event.relatedTarget)) unlight();
		};
		const onOver = (event: PointerEvent) => {
			if (event.pointerType === "mouse") light(event);
		};
		const onMove = (event: PointerEvent) => {
			if (event.pointerType !== "mouse") return;
			const rect = root.getBoundingClientRect();
			pointer.x = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
			pointer.y = clamp(((event.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
			kick();
		};
		root.addEventListener("focusin", light);
		root.addEventListener("focusout", onFocusOut);
		root.addEventListener("pointerover", onOver);
		root.addEventListener("pointerleave", unlight);
		if (!reduce) root.addEventListener("pointermove", onMove, { passive: true });

		const onScroll = () => {
			if (!visible) return;
			const rect = world.parentElement?.getBoundingClientRect();
			if (!rect) return;
			scroll = clamp((rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight, -1, 1);
			kick();
		};
		const io = new IntersectionObserver(([entry]) => {
			visible = entry.isIntersecting;
			if (visible) {
				if (!reduce) onScroll();
				// First sight: already where the scroll puts it, so nothing swings on arrival.
				if (!met) Object.assign(now, goal());
				met = true;
				kick();
			} else if (raf) {
				cancelAnimationFrame(raf);
				raf = 0;
				last = 0;
			}
		});
		io.observe(root);
		if (!reduce) window.addEventListener("scroll", onScroll, { passive: true });

		return () => {
			cancelAnimationFrame(raf);
			cancelAnimationFrame(queued);
			observer.disconnect();
			io.disconnect();
			for (const off of unlisten) off();
			root.removeEventListener("focusin", light);
			root.removeEventListener("focusout", onFocusOut);
			root.removeEventListener("pointerover", onOver);
			root.removeEventListener("pointerleave", unlight);
			root.removeEventListener("pointermove", onMove);
			window.removeEventListener("scroll", onScroll);
		};
	}, [palette]);

	return (
		<div className="b3" ref={rootRef} style={{ ...sceneVars, ...style }}>
			<canvas className="b3-floor" ref={canvasRef} aria-hidden="true" />
			<div className="b3-scene">
				<div className="b3-world" ref={worldRef}>
					{slabs}
				</div>
			</div>
			{children}
		</div>
	);
}

/** Dots at an even pitch along a run of straight legs. */
function dotted(ctx: CanvasRenderingContext2D, path: [number, number][], pitch: number, radius: number) {
	let carry = 0;
	for (let i = 1; i < path.length; i++) {
		const [x0, y0] = path[i - 1];
		const [x1, y1] = path[i];
		const length = Math.hypot(x1 - x0, y1 - y0);
		let at = carry;
		for (; at <= length; at += pitch) {
			const x = x0 + ((x1 - x0) * at) / length;
			const y = y0 + ((y1 - y0) * at) / length;
			ctx.moveTo(x + radius, y);
			ctx.arc(x, y, radius, 0, Math.PI * 2);
		}
		carry = at - length;
	}
}
