"use client";

import { Toggle, ToggleGroup } from "@ui-sdk/react/toggle";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { mulberry32 } from "../_hero/shapes";
import { dot, reducedMotion, runStage } from "./stage";

export type Category = { name: string; count: number };

const number = (n: number) => n.toLocaleString("en-GB");

/** Phones lay the filters out in wrapping rows, wider screens in columns: the arrow keys follow the reading direction. */
const ROWS = "(max-width: 40rem)";
function useRows() {
	return useSyncExternalStore(
		(onChange) => {
			const mql = window.matchMedia(ROWS);
			mql.addEventListener("change", onChange);
			return () => mql.removeEventListener("change", onChange);
		},
		() => window.matchMedia(ROWS).matches,
		() => false,
	);
}

/**
 * The directory as a field of dots, one per listing. Picking a category pulls exactly that many
 * dots out of the field and stacks them at its start, the way the site's filter does with cards.
 */
export function Directory({ total, categories, start }: { total: number; categories: Category[]; start: string }) {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const pickRef = useRef<(name: string | null) => void>(() => {});
	const [picked, setPicked] = useState<string | null>(start);
	// What the field shows first; kept current so a remount of the canvas opens on the same filter.
	const openOn = useRef<string | null>(start);

	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const still = reducedMotion();
		const rand = mulberry32(21);
		const pos = new Float32Array(total * 2);
		const goal = new Float32Array(total * 2);
		const heat = new Float32Array(total);
		const speed = new Float32Array(total);
		const members = new Map<string, Uint8Array>();
		for (let i = 0; i < total; i++) speed[i] = 2.4 + rand() * 4.6;
		for (const { name, count } of categories) {
			const order = Uint32Array.from({ length: total }, (_, i) => i);
			const set = new Uint8Array(total);
			for (let i = 0; i < count; i++) {
				const j = i + Math.floor(rand() * (total - i));
				[order[i], order[j]] = [order[j], order[i]];
				set[order[i]] = 1;
			}
			members.set(name, set);
		}

		let on: Uint8Array | null = null;
		let pitch = 10;
		let size = { w: 1, h: 1 };
		let placed = false;
		let settle = 0;
		let opened = still;
		const mouse = { x: -999, y: -999, target: 0, near: 0 };

		const lay = () => {
			const { w, h } = size;
			const tall = h > w;
			// Wide fields fill column by column, narrow ones row by row, so a category reads as one block.
			const [long, short] = tall ? [h, w] : [w, h];
			const hits = on ? on.reduce((sum, v) => sum + v, 0) : 0;
			const runs = (lanes: number) => Math.ceil(hits / lanes) + (on ? 2 : 0) + Math.ceil((total - hits) / lanes);
			let lanes = Math.max(1, Math.floor(Math.sqrt((total * short) / long)));
			while (runs(lanes) * (short / lanes) > long) lanes++;
			pitch = short / lanes;
			const stretch = long / runs(lanes);
			const restFrom = on ? Math.ceil(hits / lanes) + 2 : 0;
			let first = 0;
			let rest = 0;
			for (let i = 0; i < total; i++) {
				const hit = on?.[i] === 1;
				const slot = hit ? first++ : rest++;
				const along = (Math.floor(slot / lanes) + 0.5 + (hit ? 0 : restFrom)) * stretch;
				const across = ((slot % lanes) + 0.5) * pitch;
				goal[i * 2] = tall ? across : along;
				goal[i * 2 + 1] = tall ? along : across;
			}
			settle = 3;
		};

		const stage = runStage(canvas, (inks, kick) => {
			pickRef.current = (name) => {
				openOn.current = name;
				opened = true;
				on = (name && members.get(name)) || null;
				lay();
				kick();
			};
			return {
				resize: (w, h) => {
					size = { w, h };
					if (!placed) {
						// First the whole directory, then the filter once it is on screen.
						lay();
						pos.set(goal);
						placed = true;
					}
					if (opened) {
						on = members.get(openOn.current ?? "") ?? null;
						lay();
						pos.set(goal);
						if (still && on) for (let i = 0; i < total; i++) heat[i] = on[i];
					}
				},
				frame: (ctx, dt) => {
					if (!opened && dt > 0) {
						opened = true;
						on = members.get(openOn.current ?? "") ?? null;
						lay();
					}
					settle -= dt;
					mouse.near += (mouse.target - mouse.near) * (1 - Math.exp(-dt * 6));
					const flow = 1 - Math.exp(-dt);
					const reach = pitch * 7;
					for (let pass = 0; pass < 2; pass++) {
						ctx.fillStyle = pass ? inks.signal : inks.quiet;
						ctx.globalAlpha = pass ? 1 : on ? 0.6 : 0.9;
						ctx.beginPath();
						for (let i = 0; i < total; i++) {
							const hit = on?.[i] === 1;
							if (pass === 0) {
								const f = still ? 1 : 1 - (1 - flow) ** speed[i];
								pos[i * 2] += (goal[i * 2] - pos[i * 2]) * f;
								pos[i * 2 + 1] += (goal[i * 2 + 1] - pos[i * 2 + 1]) * f;
								heat[i] += ((hit ? 1 : 0) - heat[i]) * (still ? 1 : 1 - Math.exp(-dt * 5));
							}
							if (hit !== (pass === 1)) continue;
							const x = pos[i * 2];
							const y = pos[i * 2 + 1];
							let r = pitch * (0.15 + heat[i] * 0.19);
							if (mouse.near > 0.01) {
								const d = Math.hypot(x - mouse.x, y - mouse.y);
								if (d < reach) r += pitch * 0.2 * (1 - d / reach) * mouse.near;
							}
							dot(ctx, x, y, r);
						}
						ctx.fill();
					}
					ctx.globalAlpha = 1;
					return !still && (settle > 0 || mouse.near > 0.01 || mouse.target > 0);
				},
			};
		});

		const onMove = (e: PointerEvent) => {
			if (e.pointerType !== "mouse" || still) return;
			const rect = canvas.getBoundingClientRect();
			mouse.x = e.clientX - rect.left;
			mouse.y = e.clientY - rect.top;
			mouse.target = 1;
			stage.kick();
		};
		const onLeave = () => {
			mouse.target = 0;
		};
		canvas.addEventListener("pointermove", onMove, { passive: true });
		canvas.addEventListener("pointerleave", onLeave);
		return () => {
			canvas.removeEventListener("pointermove", onMove);
			canvas.removeEventListener("pointerleave", onLeave);
			stage.destroy();
		};
	}, [categories, total]);

	const rows = useRows();
	const shown = categories.find((category) => category.name === picked);
	return (
		<>
			<ToggleGroup
				className="built-dir__filters"
				aria-label="Filter the listings by category"
				orientation={rows ? "horizontal" : "vertical"}
				value={picked ? [picked] : []}
				onValueChange={(value) => {
					const next = value[0] ?? null;
					setPicked(next);
					pickRef.current(next);
				}}
			>
				{categories.map((category) => (
					<Toggle key={category.name} value={category.name}>
						<span data-label={category.name}>{category.name}</span>
						<b>{number(category.count)}</b>
					</Toggle>
				))}
			</ToggleGroup>
			<div className="built-dir__field">
				<canvas ref={canvasRef} aria-hidden="true" />
				<p className="built-dir__readout">
					<span aria-live="polite">
						<b>{number(shown ? shown.count : total)}</b>
						{shown ? ` of ${number(total)} listings` : " listings"}
					</span>
					<span>1 dot = 1 listing</span>
				</p>
			</div>
		</>
	);
}
