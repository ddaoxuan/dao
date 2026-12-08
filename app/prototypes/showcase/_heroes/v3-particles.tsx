"use client";

import { useEffect, useRef } from "react";

import { type FaceData, faceShape, mulberry32, tokenRgb } from "./v3-shapes";

/*
 * The hero's stippled portrait: dots gather into the face on load, then drift a little and
 * part around a mouse cursor. The same cloud reappears, small, beside the next two sections
 * (v3-accent.tsx), where it becomes a bag and an agent graph.
 */
export function ParticleFace() {
	const boxRef = useRef<HTMLDivElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);

	useEffect(() => {
		const box = boxRef.current;
		const canvas = canvasRef.current;
		const hero = box?.closest(".hero");
		const ctx = canvas?.getContext("2d");
		if (!box || !canvas || !hero || !ctx) return;

		let cancelled = false;
		let teardown = () => {};

		import("./v3-face.json").then((mod) => {
			if (cancelled) return;
			const face = (mod.default ?? mod) as FaceData;
			teardown = start(face);
		});

		function start(face: FaceData) {
			if (!box || !canvas || !hero || !ctx) return () => {};
			const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
			const narrow = window.matchMedia("(max-width: 40rem)").matches;

			// Light field (sand): dark dots, so density follows the dark; otherwise the light.
			const [fr, fg, fb] = tokenRgb(hero, "--color-field");
			const lightField = (0.2126 * fr + 0.7152 * fg + 0.0722 * fb) / 255 > 0.5;
			const set = lightField ? face.dark : face.light;
			const rand = mulberry32(7);
			const portrait = faceShape(narrow ? set.mobile : set.desktop, rand);
			const n = portrait.xy.length / 2;
			const target = portrait.xy;
			const faceTone = portrait.tone ?? new Float32Array(n);

			const colours = (["--color-name", "--color-field-ink", "--color-signal"] as const).map((name) => {
				const [r, g, b] = tokenRgb(hero, name);
				return `rgb(${r} ${g} ${b})`;
			});
			// Full opacity on small screens, where the canvas is the main picture.
			const inkAlpha = narrow ? 1 : 0.85;
			// Dot size follows the drawn size of the shape (set on resize), so the stipple keeps its weight.
			let size = 1;

			// Per dot: colour group, radius, follow speed, idle drift.
			const group = new Uint8Array(n);
			const radius = new Float32Array(n);
			const speed = new Float32Array(n);
			const drift = new Float32Array(n * 4);
			for (let i = 0; i < n; i++) {
				const r = rand();
				group[i] = r < 0.05 ? 2 : r < 0.3 ? 1 : 0;
				radius[i] = (lightField ? 0.75 : 0.65) + faceTone[i] * (lightField ? 0.9 : 0.8);
				speed[i] = 2.2 + rand() * 2.6;
				drift[i * 4] = 0.4 + rand() * 0.6;
				drift[i * 4 + 1] = 0.4 + rand() * 0.6;
				drift[i * 4 + 2] = rand() * Math.PI * 2;
				drift[i * 4 + 3] = rand() * Math.PI * 2;
			}

			// Positions in unit space; start scattered unless motion is reduced.
			const pos = new Float32Array(n * 2);
			for (let i = 0; i < n; i++) {
				if (reduce) {
					pos[i * 2] = target[i * 2];
					pos[i * 2 + 1] = target[i * 2 + 1];
				} else {
					pos[i * 2] = (rand() - 0.5) * 3.2;
					pos[i * 2 + 1] = (rand() - 0.5) * 2.6;
				}
			}

			let w = 0;
			let h = 0;
			let dpr = 1;
			let raf = 0;
			let last = 0;
			let visible = true;
			// Cursor, in unit space, and how much it currently pushes (eases in and out).
			let mx = 0;
			let my = 0;
			let hoverTarget = 0;
			let hover = 0;

			const unitScale = () => (Math.min(w, h) / 2) * 0.92;

			const draw = () => {
				ctx.setTransform(1, 0, 0, 1, 0, 0);
				ctx.clearRect(0, 0, canvas.width, canvas.height);
				const scale = unitScale() * dpr;
				const cx = (w / 2) * dpr;
				const cy = (h / 2) * dpr;
				for (let g = 0; g < 3; g++) {
					ctx.fillStyle = colours[g];
					ctx.globalAlpha = g === 1 ? inkAlpha : 1;
					ctx.beginPath();
					for (let i = 0; i < n; i++) {
						if (group[i] !== g) continue;
						const x = cx + pos[i * 2] * scale;
						const y = cy + pos[i * 2 + 1] * scale;
						const r = radius[i] * size * dpr;
						ctx.moveTo(x + r, y);
						ctx.arc(x, y, r, 0, Math.PI * 2);
					}
					ctx.fill();
				}
				ctx.globalAlpha = 1;
			};

			const step = (dt: number, time: number) => {
				hover += (hoverTarget - hover) * (1 - Math.exp(-dt * 4));
				const amp = 0.008;
				const jitter = 0.0012;
				const reach = 0.24;
				const push = 0.07 * hover;
				const t = time / 1000;
				for (let i = 0; i < n; i++) {
					let tx = target[i * 2];
					let ty = target[i * 2 + 1];
					// Idle drift: a slow swell that neighbours share, so the stipple keeps its grain,
					// plus a much smaller wander of each dot of its own.
					tx += amp * Math.sin(t * 0.55 + ty * 3.1) + jitter * Math.sin(t * drift[i * 4] + drift[i * 4 + 2]);
					ty += amp * Math.cos(t * 0.45 + tx * 2.7) + jitter * Math.cos(t * drift[i * 4 + 1] + drift[i * 4 + 3]);
					if (push > 0.0005) {
						const dx = tx - mx;
						const dy = ty - my;
						const d2 = dx * dx + dy * dy;
						if (d2 < reach * reach) {
							const d = Math.sqrt(d2) + 1e-4;
							const k = (1 - d / reach) ** 2 * push;
							tx += (dx / d) * k;
							ty += (dy / d) * k;
						}
					}
					const k = 1 - Math.exp(-dt * speed[i]);
					pos[i * 2] += (tx - pos[i * 2]) * k;
					pos[i * 2 + 1] += (ty - pos[i * 2 + 1]) * k;
				}
			};

			const frame = (time: number) => {
				raf = 0;
				const dt = last ? Math.min(0.05, (time - last) / 1000) : 1 / 60;
				last = time;
				step(dt, time);
				draw();
				// Runs while on screen (the drift never fully settles); stops when hidden or scrolled away.
				if (visible && !document.hidden) raf = requestAnimationFrame(frame);
				else last = 0;
			};

			const kick = () => {
				if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
			};

			const resize = () => {
				const rect = box.getBoundingClientRect();
				dpr = Math.min(window.devicePixelRatio || 1, 2);
				w = rect.width;
				h = rect.height;
				canvas.width = Math.round(w * dpr);
				canvas.height = Math.round(h * dpr);
				size = Math.min(1.5, Math.max(1, unitScale() / 210));
				draw();
			};

			const ro = new ResizeObserver(resize);
			ro.observe(box);
			resize();

			if (reduce) return () => ro.disconnect();

			// Soft repel for a mouse only: touch scrolls the page and should not shove the dots.
			const onPointer = (e: PointerEvent) => {
				if (e.pointerType !== "mouse") return;
				const rect = box.getBoundingClientRect();
				const s = unitScale();
				mx = (e.clientX - rect.left - w / 2) / s;
				my = (e.clientY - rect.top - h / 2) / s;
				const pad = 48;
				hoverTarget =
					e.clientX > rect.left - pad && e.clientX < rect.right + pad && e.clientY > rect.top - pad && e.clientY < rect.bottom + pad
						? 1
						: 0;
				kick();
			};
			const onLeave = () => {
				hoverTarget = 0;
			};
			const io = new IntersectionObserver(([entry]) => {
				visible = entry.isIntersecting;
				if (visible) kick();
				else if (raf) {
					cancelAnimationFrame(raf);
					raf = 0;
					last = 0;
				}
			});
			io.observe(box);
			const onVisibility = () => {
				if (!document.hidden) kick();
			};
			window.addEventListener("pointermove", onPointer, { passive: true });
			document.documentElement.addEventListener("pointerleave", onLeave);
			document.addEventListener("visibilitychange", onVisibility);
			kick();

			return () => {
				cancelAnimationFrame(raf);
				ro.disconnect();
				io.disconnect();
				window.removeEventListener("pointermove", onPointer);
				document.documentElement.removeEventListener("pointerleave", onLeave);
				document.removeEventListener("visibilitychange", onVisibility);
			};
		}

		return () => {
			cancelled = true;
			teardown();
		};
	}, []);

	return (
		<div className="hero3__visual">
			<div className="hero3__art" ref={boxRef} aria-hidden="true">
				<canvas className="hero3__canvas" ref={canvasRef} />
			</div>
		</div>
	);
}
