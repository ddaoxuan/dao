"use client";

import { type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode, useRef, useState } from "react";

const LAND = { w: 100, h: 60 };

type Item = { id: string; name: string; w: number; h: number; x: number; y: number };

// Sizes and positions as saved in the app's screenshot, in metres from the top left corner.
const START: Item[] = [
	{ id: "house", name: "House", w: 22, h: 14, x: 8, y: 6 },
	{ id: "terrace", name: "Terrace", w: 14, h: 8, x: 8, y: 22 },
	{ id: "patch", name: "Vegetable patch", w: 30, h: 12, x: 60, y: 8 },
	{ id: "orchard", name: "Orchard", w: 26, h: 20, x: 62, y: 34 },
	{ id: "greenhouse", name: "Greenhouse", w: 10, h: 8, x: 40, y: 44 },
];

const grid = (cols: number, rows: number) => Array.from({ length: cols * rows }, (_, i) => [i % cols, Math.floor(i / cols)] as const);

/** Each element as a site plan would draw it, in metres. */
const DRAWING: Record<string, ReactNode> = {
	house: <path d="M0 0L7 7L0 14M22 0L15 7L22 14M7 7H15" />,
	terrace: <path d="M0 2H14M0 4H14M0 6H14M5 0V2M10 2V4M4 4V6M9 6V8" />,
	patch: grid(20, 6).map(([x, y]) => <circle key={`${x}-${y}`} cx={1.5 + x * 1.42} cy={1.5 + y * 1.8} r={y % 2 ? 0.34 : 0.22} className="is-dot" />),
	orchard: grid(4, 3).map(([x, y]) => (
		<g key={`${x}-${y}`} transform={`translate(${4 + x * 6} ${4 + y * 6})`}>
			<circle r={2.1} className="is-crown" />
			<circle r={0.4} className="is-dot" />
		</g>
	)),
	greenhouse: <path d="M2.5 0V8M5 0V8M7.5 0V8M0 4H10" />,
};

const clamp = (v: number, max: number) => Math.min(max, Math.max(0, v));

/** The house is labelled beside it, the rest below; a label turns round rather than leave the plot. */
const nameAt = (item: Item) =>
	item.id === "house"
		? { "data-at": item.x > 64 ? "left" : "right" }
		: { "data-at": item.y + item.h > 54 ? "above" : "below", "data-end": item.x > 78 || undefined };

/** A 100 by 60 metre plot drawn to scale. Elements move by drag, or by arrow key, a metre at a time. */
export function Plot() {
	const plotRef = useRef<HTMLDivElement>(null);
	const grab = useRef<{ id: string; dx: number; dy: number } | null>(null);
	const [items, setItems] = useState(START);
	const [active, setActive] = useState("house");
	const [held, setHeld] = useState(false);

	const move = (id: string, to: (item: Item) => { x: number; y: number }) =>
		setItems((all) =>
			all.map((item) => {
				if (item.id !== id) return item;
				const { x, y } = to(item);
				return { ...item, x: clamp(Math.round(x), LAND.w - item.w), y: clamp(Math.round(y), LAND.h - item.h) };
			}),
		);
	const metres = (e: PointerEvent) => {
		const rect = plotRef.current?.getBoundingClientRect();
		if (!rect) return { x: 0, y: 0 };
		return { x: ((e.clientX - rect.left) / rect.width) * LAND.w, y: ((e.clientY - rect.top) / rect.height) * LAND.h };
	};

	const onPointerDown = (e: PointerEvent<HTMLButtonElement>, item: Item) => {
		if (e.button !== 0) return;
		const at = metres(e);
		grab.current = { id: item.id, dx: at.x - item.x, dy: at.y - item.y };
		e.currentTarget.setPointerCapture(e.pointerId);
		setActive(item.id);
		setHeld(true);
	};
	const onPointerMove = (e: PointerEvent) => {
		const held = grab.current;
		if (!held) return;
		const at = metres(e);
		move(held.id, () => ({ x: at.x - held.dx, y: at.y - held.dy }));
	};
	const drop = () => {
		grab.current = null;
		setHeld(false);
	};
	const onKeyDown = (e: KeyboardEvent, item: Item) => {
		const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
		if (!step) return;
		e.preventDefault();
		move(item.id, ({ x, y }) => ({ x: x + step[0], y: y + step[1] }));
	};

	const now = items.find((item) => item.id === active) ?? items[0];
	const at = (style: Record<string, number>) => style as CSSProperties;

	return (
		<div className="built-plot__sheet" data-held={held || undefined}>
			<span className="built-plot__width" aria-hidden="true">
				100 m
			</span>
			<span className="built-plot__height" aria-hidden="true">
				60 m
			</span>
			<div className="built-plot__land" ref={plotRef} role="group" aria-label="A plot of 100 by 60 metres. Arrow keys move the focused element.">
				{items.map((item) => (
					<button
						type="button"
						key={item.id}
						className="built-plot__item"
						data-active={item.id === active || undefined}
						style={at({ "--x": item.x, "--y": item.y, "--w": item.w, "--h": item.h })}
						aria-label={`${item.name}, ${item.w} by ${item.h} metres, ${item.x} from the left and ${item.y} from the top`}
						onFocus={() => setActive(item.id)}
						onPointerDown={(e) => onPointerDown(e, item)}
						onPointerMove={onPointerMove}
						onPointerUp={drop}
						onPointerCancel={drop}
						onKeyDown={(e) => onKeyDown(e, item)}
					>
						<svg viewBox={`0 0 ${item.w} ${item.h}`} aria-hidden="true" focusable="false">
							{DRAWING[item.id]}
						</svg>
						<span className="built-plot__name" {...nameAt(item)}>
							{item.name}
						</span>
					</button>
				))}
				<span className="built-plot__dim built-plot__dim--x" style={at({ "--x": now.x, "--y": now.y + now.h / 2 })} aria-hidden="true">
					{now.x > 5 ? <b>{now.x} m</b> : null}
				</span>
				<span className="built-plot__dim built-plot__dim--y" style={at({ "--x": now.x + now.w / 2, "--y": now.y })} aria-hidden="true">
					{now.y > 4 ? <b>{now.y} m</b> : null}
				</span>
			</div>
		</div>
	);
}
