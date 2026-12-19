"use client";

import { Button } from "@ui-sdk/react/button";
import { useEffect, useRef } from "react";

import land from "./land.json";
import { bytes, dot, reducedMotion, runStage } from "./stage";

const RAD = Math.PI / 180;

type Place = { name: string; lat: number; lon: number; side: "left" | "right" | "below" };

// The countries in the app's own list (lib/places.ts in ddaoxuan/places-visited), pinned near their middle.
const PLACES: Place[] = [
	{ name: "United Kingdom", lat: 53.2, lon: -1.6, side: "left" },
	{ name: "Poland", lat: 52, lon: 19.2, side: "right" },
	{ name: "Czech Republic", lat: 49.8, lon: 15.5, side: "left" },
	{ name: "Spain", lat: 40, lon: -3.6, side: "left" },
	{ name: "Greece", lat: 39, lon: 22, side: "below" },
	{ name: "Turkey", lat: 39, lon: 35, side: "right" },
	{ name: "United States", lat: 39.5, lon: -98.5, side: "right" },
];

/** Unit vector for a point on the sphere: x towards 90° east, y north, z towards 0° east. */
const vector = (lat: number, lon: number) => [Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD)] as const;

/** The land as evenly spread dots. The sphere's points follow from their index, so only a bit each is stored. */
function landPoints() {
	const bits = bytes(land.bits);
	const been = new Set(land.been);
	const turn = Math.PI * (3 - Math.sqrt(5));
	const out: number[] = [];
	for (let i = 0; i < land.n; i++) {
		if (!(bits[i >> 3] & (1 << (i & 7)))) continue;
		const y = 1 - (2 * (i + 0.5)) / land.n;
		const ring = Math.sqrt(1 - y * y);
		const a = i * turn;
		out.push(Math.sin(a) * ring, y, Math.cos(a) * ring, been.has(i) ? 1 : 0);
	}
	return Float32Array.from(out);
}

/** A dotted globe that turns by drag. Each pin's label is a button that turns the globe to face it. */
export function Globe() {
	const boxRef = useRef<HTMLDivElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const faceRef = useRef<(place: Place) => void>(() => {});

	useEffect(() => {
		const box = boxRef.current;
		const canvas = canvasRef.current;
		if (!box || !canvas) return;
		const still = reducedMotion();
		const points = landPoints();
		const labels = [...box.querySelectorAll<HTMLElement>(".built-globe__pin")];
		const widths = labels.map((label) => label.firstElementChild?.getBoundingClientRect().width ?? 0);
		const pins = PLACES.map((place) => vector(place.lat, place.lon));

		// On a phone the labels reach the edges, so the globe leans less and sits a little further west.
		const narrow = window.innerWidth < 640;
		const view = { lon: narrow ? 8 : 17, lat: 36 };
		const goal = { ...view };
		const spin = { lon: 0, lat: 0 };
		let sway = still ? 0 : 1;
		let cx = 0;
		let cy = 0;
		let radius = 1;
		let drag: { id: number; x: number; y: number; moved: boolean; t: number } | null = null;

		const stage = runStage(canvas, (inks, kick) => {
			faceRef.current = (place) => {
				sway = 0;
				spin.lon = spin.lat = 0;
				// The short way round.
				goal.lon = place.lon + Math.round((view.lon - place.lon) / 360) * 360;
				goal.lat = place.lat - 12;
				if (still) Object.assign(view, goal);
				kick();
			};
			return {
				resize: (w, h) => {
					radius = Math.min(w, h) * 0.43;
					cx = w / 2;
					cy = h / 2 + radius * 0.04;
				},
				frame: (ctx, dt, time) => {
					if (!drag) {
						goal.lon += spin.lon * dt;
						goal.lat = Math.max(-70, Math.min(70, goal.lat + spin.lat * dt));
						const drop = Math.exp(-dt * 2.2);
						spin.lon *= drop;
						spin.lat *= drop;
					}
					const ease = still || drag ? 1 : 1 - Math.exp(-dt * 7);
					const lean = sway * Math.sin(time * 0.22) * (narrow ? 6 : 14);
					view.lon += (goal.lon + lean - view.lon) * ease;
					view.lat += (goal.lat - view.lat) * ease;

					const sl = Math.sin(view.lon * RAD);
					const cl = Math.cos(view.lon * RAD);
					const st = Math.sin(view.lat * RAD);
					const ct = Math.cos(view.lat * RAD);
					const turn = (x: number, y: number, z: number) => {
						const rx = x * cl - z * sl;
						const rz = x * sl + z * cl;
						return [rx, y * ct - rz * st, y * st + rz * ct] as const;
					};
					const px = radius / 290;

					// Where each pin and its label sit, so the land can leave them room. A pin shows only once it faces
					// the viewer, so one just over the rim (the United States, seen from Europe) leaves no ghost label.
					const placed = pins.map((p, i) => {
						const [x, y, z] = turn(p[0], p[1], p[2]);
						const hx = cx + x * radius * 1.13;
						const hy = cy - y * radius * 1.13;
						const w = widths[i];
						// A label that would run off the left edge swaps to the other side of its pin.
						const side = PLACES[i].side === "left" && hx - w < -2 ? "right" : PLACES[i].side;
						const left = side === "right" ? hx + 8 : side === "left" ? hx - 8 - w : hx - w / 2;
						const top = side === "below" ? hy + 8 : hy - 11;
						return { x: cx + x * radius, y: cy - y * radius, hx, hy, side, left, right: left + w, top, bottom: top + 22, near: Math.min(1, Math.max(0, (z - 0.14) * 6)) };
					});
					const covered = (sx: number, sy: number) => placed.some((p) => p.near > 0.3 && sx > p.left && sx < p.right && sy > p.top && sy < p.bottom);

					// Four depths on the near side, the far side showing faintly through.
					const layers: number[][] = [[], [], [], [], [], []];
					for (let i = 0; i < points.length; i += 4) {
						const [x, y, z] = turn(points[i], points[i + 1], points[i + 2]);
						const sx = cx + x * radius;
						const sy = cy - y * radius;
						if (covered(sx, sy)) continue;
						if (z < -0.02) layers[0].push(sx, sy, 0.75 * px);
						else if (points[i + 3]) layers[5].push(sx, sy, (1.2 + z * 1.1) * Math.max(0.75, px));
						else {
							const light = Math.max(0, x * -0.42 + y * 0.46 + z * 0.78);
							layers[1 + Math.min(3, Math.floor(light * 4))].push(sx, sy, (0.55 + z * 0.5 + light * 0.85) * Math.max(0.75, px));
						}
					}
					[0.2, 0.42, 0.62, 0.82, 1, 1].forEach((alpha, n) => {
						ctx.globalAlpha = alpha;
						ctx.fillStyle = n === 5 ? inks.signal : n === 0 ? inks.quiet : inks.ink;
						ctx.beginPath();
						const layer = layers[n];
						for (let i = 0; i < layer.length; i += 3) dot(ctx, layer[i], layer[i + 1], layer[i + 2]);
						ctx.fill();
					});

					// The edge of the sphere, as a ring of dots.
					ctx.globalAlpha = 0.55;
					ctx.fillStyle = inks.quiet;
					ctx.beginPath();
					const ring = Math.round((radius * 2 * Math.PI) / 7);
					for (let i = 0; i < ring; i++) {
						const a = (i / ring) * Math.PI * 2;
						dot(ctx, cx + Math.cos(a) * radius * 1.012, cy + Math.sin(a) * radius * 1.012, 0.8);
					}
					ctx.fill();
					ctx.globalAlpha = 1;

					placed.forEach(({ x, y, hx, hy, side, near }, i) => {
						if (near > 0) {
							const r = Math.max(4, 5.5 * px);
							ctx.globalAlpha = near;
							ctx.strokeStyle = inks.signal;
							ctx.lineWidth = 1;
							ctx.beginPath();
							ctx.moveTo(x, y);
							ctx.lineTo(hx, hy);
							ctx.stroke();
							// A clear ring keeps the head apart from the dots behind it.
							ctx.globalCompositeOperation = "destination-out";
							ctx.beginPath();
							dot(ctx, hx, hy, r + 2.5);
							ctx.fill();
							ctx.globalCompositeOperation = "source-over";
							ctx.fillStyle = inks.signal;
							ctx.beginPath();
							dot(ctx, hx, hy, r);
							ctx.fill();
							ctx.globalAlpha = 1;
						}
						const label = labels[i];
						label.dataset.side = side;
						label.style.transform = `translate(${hx.toFixed(1)}px, ${hy.toFixed(1)}px)`;
						label.style.opacity = near.toFixed(2);
						label.style.pointerEvents = near > 0.5 ? "auto" : "none";
					});

					return !still && (sway > 0 || drag !== null || Math.abs(spin.lon) + Math.abs(spin.lat) > 0.05 || Math.abs(goal.lon - view.lon) + Math.abs(goal.lat - view.lat) > 0.01);
				},
			};
		});

		const onDown = (e: PointerEvent) => {
			if (e.button !== 0 || Math.hypot(e.clientX - box.getBoundingClientRect().left - cx, e.clientY - box.getBoundingClientRect().top - cy) > radius * 1.2) return;
			drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false, t: e.timeStamp };
		};
		const onMove = (e: PointerEvent) => {
			if (!drag || e.pointerId !== drag.id) return;
			const dx = e.clientX - drag.x;
			const dy = e.clientY - drag.y;
			if (!drag.moved) {
				if (Math.hypot(dx, dy) < 4) return;
				drag.moved = true;
				box.setPointerCapture(e.pointerId);
				box.dataset.held = "";
				Object.assign(goal, view);
				sway = 0;
			}
			const perPx = 1 / radius / RAD;
			const step = Math.max(0.008, (e.timeStamp - drag.t) / 1000);
			goal.lon -= dx * perPx;
			goal.lat = Math.max(-70, Math.min(70, goal.lat + dy * perPx));
			const cap = (v: number, most: number) => Math.min(most, Math.max(-most, v));
			spin.lon = cap(spin.lon * 0.6 - ((dx * perPx) / step) * 0.4, 110);
			spin.lat = cap(spin.lat * 0.6 + ((dy * perPx) / step) * 0.4, 40);
			Object.assign(drag, { x: e.clientX, y: e.clientY, t: e.timeStamp });
			stage.kick();
		};
		const onUp = (e: PointerEvent) => {
			if (!drag || e.pointerId !== drag.id) return;
			// A pause before letting go means no throw.
			if (still || e.timeStamp - drag.t > 80) spin.lon = spin.lat = 0;
			drag = null;
			delete box.dataset.held;
			stage.kick();
		};
		box.addEventListener("pointerdown", onDown);
		window.addEventListener("pointermove", onMove);
		window.addEventListener("pointerup", onUp);
		window.addEventListener("pointercancel", onUp);
		return () => {
			box.removeEventListener("pointerdown", onDown);
			window.removeEventListener("pointermove", onMove);
			window.removeEventListener("pointerup", onUp);
			window.removeEventListener("pointercancel", onUp);
			stage.destroy();
		};
	}, []);

	return (
		<div className="built-globe__box" ref={boxRef}>
			<canvas ref={canvasRef} aria-hidden="true" />
			<ul aria-label="Countries pinned on the globe">
				{PLACES.map((place) => (
					<li key={place.name}>
						<Button
							className="built-globe__pin"
							data-side={place.side}
							onClick={() => faceRef.current(place)}
							onFocus={(e) => e.currentTarget.matches(":focus-visible") && faceRef.current(place)}
						>
							<span>{place.name}</span>
						</Button>
					</li>
				))}
			</ul>
		</div>
	);
}
