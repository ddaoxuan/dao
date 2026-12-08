"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Frame 2 overlay: edge rulers, section coordinates and two measured dimension lines.
 * Everything is read from the DOM after mount and on resize, drawn in one absolutely positioned,
 * aria-hidden layer over the `.sc` wrapper, so it never takes part in layout.
 */

type Tone = "paper" | "field" | "night";
type Seg = { top: number; bottom: number; tone: Tone };
/** A dimension along one axis; `ext` is the span of its two extension lines on the other axis. */
type Dim = { axis: "x" | "y"; from: number; to: number; at: number; label: string; tone: Tone; ext?: [number, number] };
type Sheet = { width: number; height: number; segs: Seg[]; dims: Dim[] };

const FIELD = ".hero, .pagebar, .about, .footer, .frame-band--field, .bp-block";
const NIGHT = ".projects, .frame-band--night";
/** Ruler steps, in px: fine tick, long tick, numbered tick. */
const LABEL_STEP = 160;
/** Left ruler width and top ruler height; the right edge is kept for vertical dimensions. */
const RULER_Y = 18;
const RULER_X = 14;
const DIM_COLUMN = 28;

function rem(px: number, base: number): string {
	return `${Number((px / base).toFixed(2))} rem`;
}

function toneAt(segs: Seg[], y: number): Tone {
	return segs.find((s) => y >= s.top && y < s.bottom)?.tone ?? "paper";
}

function measure(sc: HTMLElement): Sheet {
	const box = sc.getBoundingClientRect();
	const width = sc.clientWidth;
	const height = sc.offsetHeight;
	const base = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;

	// Surfaces in document order, with the paper gaps between them filled in.
	const found: Seg[] = [];
	for (const [selector, tone] of [
		[FIELD, "field"],
		[NIGHT, "night"],
	] as const) {
		for (const el of sc.querySelectorAll(selector)) {
			const r = el.getBoundingClientRect();
			if (r.height > 0) found.push({ top: r.top - box.top, bottom: r.bottom - box.top, tone });
		}
	}
	found.sort((a, b) => a.top - b.top);
	const segs: Seg[] = [];
	let cursor = 0;
	const push = (seg: Seg) => {
		const last = segs[segs.length - 1];
		if (last && last.tone === seg.tone && seg.top - last.bottom < 1) last.bottom = Math.max(last.bottom, seg.bottom);
		else if (seg.bottom - seg.top >= 1) segs.push(seg);
	};
	for (const s of found) {
		if (s.bottom <= cursor) continue;
		if (s.top > cursor + 0.5) push({ top: cursor, bottom: s.top, tone: "paper" });
		push({ top: Math.max(s.top, cursor), bottom: s.bottom, tone: s.tone });
		cursor = s.bottom;
	}
	if (cursor < height) push({ top: cursor, bottom: height, tone: "paper" });

	// The two measured blocks: the page head's height, and the width of the column under it.
	const dims: Dim[] = [];
	const head = sc.querySelector<HTMLElement>(".hero, .article__head, .pagehead");
	if (head) {
		const r = head.getBoundingClientRect();
		const top = r.top - box.top;
		const bottom = r.bottom - box.top;
		const at = width - DIM_COLUMN / 2;
		// A full-width surface reaches the dimension column itself; a page head gets extension lines out to it.
		const reach = r.right - box.left;
		const ext: [number, number] | undefined = reach < at - 24 ? [reach + 8, at + 6] : undefined;
		dims.push({ axis: "y", from: top, to: bottom, at, label: rem(r.height, base), tone: toneAt(segs, top + 1), ext });

		const column = head.matches(".hero") ? (head.querySelector<HTMLElement>(".hero__stage") ?? head) : head;
		const c = column.getBoundingClientRect();
		const cs = getComputedStyle(column);
		const left = c.left - box.left + Number.parseFloat(cs.paddingLeft);
		const right = c.right - box.left - Number.parseFloat(cs.paddingRight);
		// Under the hero and the page head there is a bottom gap to draw in; the article head draws above itself.
		const above = head.matches(".article__head");
		const y = above ? top - 28 : bottom - 26;
		dims.push({ axis: "x", from: left, to: right, at: y, label: rem(right - left, base), tone: toneAt(segs, y), ext: above ? [y - 6, top - 4] : undefined });
	}

	return { width, height, segs, dims };
}

function Arrow({ x, y, dir }: { x: number; y: number; dir: "up" | "down" | "left" | "right" }) {
	const l = 7;
	const w = 2.5;
	const points = {
		up: `${x},${y} ${x - w},${y + l} ${x + w},${y + l}`,
		down: `${x},${y} ${x - w},${y - l} ${x + w},${y - l}`,
		left: `${x},${y} ${x + l},${y - w} ${x + l},${y + w}`,
		right: `${x},${y} ${x - l},${y - w} ${x - l},${y + w}`,
	}[dir];
	return <polygon points={points} />;
}

export function BlueprintOverlay() {
	const ref = useRef<HTMLDivElement>(null);
	const [sheet, setSheet] = useState<Sheet | null>(null);

	useEffect(() => {
		const sc = ref.current?.closest<HTMLElement>(".sc");
		if (!sc) return;
		let frame = 0;
		const update = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(() => setSheet(measure(sc)));
		};
		update();
		const ro = new ResizeObserver(update);
		ro.observe(sc);
		window.addEventListener("resize", update);
		document.fonts?.ready.then(update);
		return () => {
			cancelAnimationFrame(frame);
			ro.disconnect();
			window.removeEventListener("resize", update);
		};
	}, []);

	const labelsY: number[] = [];
	const labelsX: number[] = [];
	if (sheet) {
		for (let y = LABEL_STEP; y < sheet.height - 24; y += LABEL_STEP) labelsY.push(y);
		for (let x = LABEL_STEP; x < sheet.width - DIM_COLUMN - 32; x += LABEL_STEP) labelsX.push(x);
	}
	const topTone = sheet?.segs[0]?.tone ?? "field";

	return (
		<div ref={ref} className="bp-overlay" aria-hidden="true">
			{sheet ? (
				<>
					{sheet.segs.map((s) => (
						<div
							key={`r${s.top}`}
							className={`bp-ruler bp-ruler--y bp-tone--${s.tone}`}
							style={{ top: s.top, height: s.bottom - s.top, width: RULER_Y, backgroundPositionY: -s.top }}
						/>
					))}
					<div className={`bp-ruler bp-ruler--x bp-tone--${topTone}`} style={{ left: RULER_Y, width: sheet.width - RULER_Y - DIM_COLUMN, height: RULER_X }} />
					<div className={`bp-ruler-corner bp-tone--${topTone}`} style={{ width: RULER_Y, height: RULER_X }} />
					{labelsY.map((y) => (
						<span key={`y${y}`} className={`bp-num bp-num--y bp-tone--${toneAt(sheet.segs, y)}`} style={{ top: y }}>
							{y}
						</span>
					))}
					{labelsX.map((x) => (
						<span key={`x${x}`} className={`bp-num bp-num--x bp-tone--${topTone}`} style={{ left: x }}>
							{x}
						</span>
					))}
					{sheet.segs.slice(1).map((s) => (
						<span key={`c${s.top}`} className={`bp-coord bp-tone--${s.tone}`} style={{ top: s.top }}>
							y {Math.round(s.top)}
						</span>
					))}
					<svg className="bp-dims" width={sheet.width} height={sheet.height} viewBox={`0 0 ${sheet.width} ${sheet.height}`}>
						{sheet.dims.map((d) => (
							<g key={d.axis} className={`bp-tone--${d.tone}`}>
								{d.axis === "y" ? (
									<>
										<line x1={d.at} y1={d.from + 1} x2={d.at} y2={d.to - 1} />
										<line x1={d.at - 6} y1={d.from + 0.5} x2={d.at + 6} y2={d.from + 0.5} />
										<line x1={d.at - 6} y1={d.to - 0.5} x2={d.at + 6} y2={d.to - 0.5} />
										{d.ext ? (
											<>
												<line className="bp-ext" x1={d.ext[0]} y1={d.from + 0.5} x2={d.ext[1]} y2={d.from + 0.5} />
												<line className="bp-ext" x1={d.ext[0]} y1={d.to - 0.5} x2={d.ext[1]} y2={d.to - 0.5} />
											</>
										) : null}
										<Arrow x={d.at} y={d.from + 1} dir="up" />
										<Arrow x={d.at} y={d.to - 1} dir="down" />
									</>
								) : (
									<>
										<line x1={d.from} y1={d.at} x2={d.to} y2={d.at} />
										<line x1={d.from + 0.5} y1={d.at - 6} x2={d.from + 0.5} y2={d.at + 6} />
										<line x1={d.to - 0.5} y1={d.at - 6} x2={d.to - 0.5} y2={d.at + 6} />
										{d.ext ? (
											<>
												<line className="bp-ext" x1={d.from + 0.5} y1={d.ext[0]} x2={d.from + 0.5} y2={d.ext[1]} />
												<line className="bp-ext" x1={d.to - 0.5} y1={d.ext[0]} x2={d.to - 0.5} y2={d.ext[1]} />
											</>
										) : null}
										<Arrow x={d.from + 1} y={d.at} dir="left" />
										<Arrow x={d.to - 1} y={d.at} dir="right" />
									</>
								)}
							</g>
						))}
					</svg>
					{sheet.dims.map((d) => (
						<span
							key={`l${d.axis}`}
							className={`bp-dim-label bp-dim-label--${d.axis} bp-tone--${d.tone}`}
							style={d.axis === "y" ? { left: d.at, top: (d.from + d.to) / 2 } : { left: (d.from + d.to) / 2, top: d.at }}
						>
							{d.label}
						</span>
					))}
				</>
			) : null}
		</div>
	);
}
