"use client";

import Image from "next/image";
import {
	useCallback,
	useRef,
	type CSSProperties,
	type KeyboardEvent,
	type MouseEvent,
	type PointerEvent,
	type ReactNode,
} from "react";

import { openSource, posts, profile, projects, socials, type Shot } from "./_data";

/*
 * The desk is drawn on a 1360 x 800 frame. Every card's resting place is
 * fixed here, so the server and the client render the same layout (no
 * hydration mismatch, no shift). Moving a card only adds a translate on top.
 */
const FRAME = { w: 1360, h: 800 };

type Place = { x: number; y: number; w: number; r: number };

const places: Record<string, Place> = {
	name: { x: 56, y: 92, w: 470, r: -1.2 },
	portrait: { x: 566, y: 40, w: 232, r: 3.5 },
	[openSource.id]: { x: 838, y: 44, w: 470, r: -1.8 },
	setup: { x: 596, y: 372, w: 236, r: -2.6 },
	[projects[0].id]: { x: 868, y: 452, w: 250, r: 2.4 },
	[projects[1].id]: { x: 1112, y: 402, w: 214, r: -3.2 },
	[posts[0].id]: { x: 44, y: 492, w: 236, r: -3 },
	[posts[1].id]: { x: 296, y: 516, w: 236, r: 2.2 },
	[posts[2].id]: { x: 150, y: 642, w: 236, r: -1 },
	work: { x: 594, y: 618, w: 236, r: 1.6 },
};

const pct = (n: number, of: number) => `${((n / of) * 100).toFixed(3)}%`;

function placeStyle(id: string, order: number): CSSProperties {
	const p = places[id];
	return {
		"--x": pct(p.x, FRAME.w),
		"--y": pct(p.y, FRAME.h),
		"--w": pct(p.w, FRAME.w),
		"--r": `${p.r}deg`,
		"--i": order,
	} as CSSProperties;
}

const NUDGE = 10;

type Drag = {
	id: string;
	pointerId: number;
	startX: number;
	startY: number;
	originX: number;
	originY: number;
	minX: number;
	maxX: number;
	minY: number;
	maxY: number;
	moved: boolean;
};

export function Board() {
	const boardRef = useRef<HTMLDivElement>(null);
	const offsets = useRef<Record<string, { x: number; y: number }>>({});
	const drag = useRef<Drag | null>(null);
	const suppressClick = useRef(false);
	const top = useRef(20);

	const canMove = () =>
		typeof window !== "undefined" && window.matchMedia("(min-width: 72rem)").matches;

	const apply = (el: HTMLElement, id: string) => {
		const o = offsets.current[id] ?? { x: 0, y: 0 };
		el.style.setProperty("--dx", `${o.x}px`);
		el.style.setProperty("--dy", `${o.y}px`);
	};

	const raise = (el: HTMLElement) => {
		top.current += 1;
		el.style.zIndex = String(top.current);
	};

	/** How far a card may travel: it can hang half off the desk, never leave it. */
	const bounds = (el: HTMLElement, id: string) => {
		const board = boardRef.current!.getBoundingClientRect();
		const rect = el.getBoundingClientRect();
		const o = offsets.current[id] ?? { x: 0, y: 0 };
		return {
			minX: o.x + (board.left - rect.left) - rect.width / 2,
			maxX: o.x + (board.right - rect.right) + rect.width / 2,
			minY: o.y + (board.top - rect.top) - rect.height / 3,
			maxY: o.y + (board.bottom - rect.bottom) + rect.height / 3,
		};
	};

	const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

	const onPointerDown = useCallback((event: PointerEvent<HTMLDivElement>, id: string) => {
		if (!canMove() || event.button !== 0 || event.pointerType === "touch") return;
		const el = event.currentTarget;
		const o = offsets.current[id] ?? { x: 0, y: 0 };
		drag.current = {
			id,
			pointerId: event.pointerId,
			startX: event.clientX,
			startY: event.clientY,
			originX: o.x,
			originY: o.y,
			moved: false,
			...bounds(el, id),
		};
		raise(el);
	}, []);

	const onPointerMove = useCallback((event: PointerEvent<HTMLDivElement>) => {
		const d = drag.current;
		if (!d || d.pointerId !== event.pointerId) return;
		const dx = event.clientX - d.startX;
		const dy = event.clientY - d.startY;
		if (!d.moved && Math.hypot(dx, dy) < 4) return;
		const el = event.currentTarget;
		if (!d.moved) {
			// Capture only once it is a drag, so a plain click still reaches the link.
			d.moved = true;
			el.dataset.lifted = "";
			el.setPointerCapture(event.pointerId);
		}
		offsets.current[d.id] = {
			x: clamp(d.originX + dx, d.minX, d.maxX),
			y: clamp(d.originY + dy, d.minY, d.maxY),
		};
		apply(el, d.id);
	}, []);

	const endDrag = useCallback((event: PointerEvent<HTMLDivElement>) => {
		const d = drag.current;
		if (!d || d.pointerId !== event.pointerId) return;
		const el = event.currentTarget;
		if (el.hasPointerCapture(event.pointerId)) el.releasePointerCapture(event.pointerId);
		delete el.dataset.lifted;
		suppressClick.current = d.moved;
		drag.current = null;
	}, []);

	const onClickCapture = useCallback((event: MouseEvent<HTMLDivElement>) => {
		// A drag that ends over a link must not follow it.
		if (suppressClick.current) {
			event.preventDefault();
			event.stopPropagation();
			suppressClick.current = false;
		}
	}, []);

	const onKeyDown = useCallback((event: KeyboardEvent<HTMLDivElement>, id: string) => {
		const target = event.target as HTMLElement;
		if (!target.hasAttribute("data-handle") || !canMove()) return;
		const step = event.shiftKey ? NUDGE * 4 : NUDGE;
		const delta: Record<string, [number, number]> = {
			ArrowLeft: [-step, 0],
			ArrowRight: [step, 0],
			ArrowUp: [0, -step],
			ArrowDown: [0, step],
		};
		const move = delta[event.key];
		if (!move) return;
		event.preventDefault();
		const el = event.currentTarget;
		const b = bounds(el, id);
		const o = offsets.current[id] ?? { x: 0, y: 0 };
		offsets.current[id] = {
			x: clamp(o.x + move[0], b.minX, b.maxX),
			y: clamp(o.y + move[1], b.minY, b.maxY),
		};
		raise(el);
		apply(el, id);
	}, []);

	const tidy = () => {
		offsets.current = {};
		top.current = 20;
		boardRef.current?.querySelectorAll<HTMLElement>(".cv-card").forEach((el) => {
			el.style.removeProperty("--dx");
			el.style.removeProperty("--dy");
			el.style.removeProperty("z-index");
		});
	};

	let order = 0;
	const card = (id: string, kind: string, children: ReactNode) => (
		<div
			key={id}
			className="cv-card"
			data-kind={kind}
			style={placeStyle(id, order++)}
			onPointerDown={(e) => onPointerDown(e, id)}
			onPointerMove={onPointerMove}
			onPointerUp={endDrag}
			onPointerCancel={endDrag}
			onClickCapture={onClickCapture}
			onKeyDown={(e) => onKeyDown(e, id)}
		>
			{children}
		</div>
	);

	const print = (shot: Shot, priority = false, sizes = "(min-width: 72rem) 36vw, 80vw") =>
		card(
			shot.id,
			"print",
			<a
				className="cv-body cv-print"
				href={shot.href}
				target="_blank"
				rel="noopener noreferrer"
				draggable={false}
				data-handle=""
			>
				<span className="cv-print__frame">
					<Image
						src={shot.image}
						alt={shot.alt}
						sizes={sizes}
						priority={priority}
						draggable={false}
						placeholder="blur"
					/>
				</span>
				<span className="cv-print__caption">
					<span className="cv-print__title">{shot.title}</span>
					{shot.facts ? <span className="cv-figure">{shot.facts[0]}</span> : null}
				</span>
			</a>,
		);

	return (
		<section className="cv-desk" aria-labelledby="cv-name">
			<div className="cv-board" ref={boardRef}>
				{card(
					"name",
					"note",
					<div
						className="cv-body cv-namecard"
						tabIndex={0}
						role="group"
						aria-roledescription="movable card"
						aria-label={profile.name}
						data-handle=""
					>
						<h1 id="cv-name">{profile.name}</h1>
						<p className="cv-namecard__intro">{profile.intro}</p>
						<ul className="cv-links" aria-label="Elsewhere">
							{socials.map((s) => (
								<li key={s.label}>
									<a href={s.href} target="_blank" rel="noopener noreferrer" draggable={false}>
										{s.label}
									</a>
								</li>
							))}
							<li>
								<span className="cv-fill" data-fill="email">
									Email to come
								</span>
							</li>
						</ul>
					</div>,
				)}
				{card(
					"portrait",
					"print",
					<a className="cv-body cv-print" href="#about" draggable={false} data-handle="">
						<span className="cv-print__frame cv-print__frame--square">
							<Image
								src={profile.portrait}
								alt="Dawid Daoxuan in a black roll-neck, in profile against a garden wall."
								sizes="(min-width: 72rem) 17vw, 60vw"
								priority
								draggable={false}
								placeholder="blur"
							/>
						</span>
						<span className="cv-print__caption">
							<span className="cv-print__title">{profile.city}</span>
						</span>
					</a>,
				)}
				{print(openSource, true)}
				{card(
					"setup",
					"print",
					<a className="cv-body cv-print" href="#setup" draggable={false} data-handle="">
						<span
							className="cv-print__frame cv-print__frame--wide cv-slot"
							data-slot="setup"
							data-alt="The desk from above: laptop, keyboard, monitor and the tools in daily use"
						>
							<span className="cv-slot__note">Desk photo to come</span>
						</span>
						<span className="cv-print__caption">
							<span className="cv-print__title">Setup</span>
						</span>
					</a>,
				)}
				{print(projects[0], false, "(min-width: 72rem) 19vw, 70vw")}
				{print(projects[1], false, "(min-width: 72rem) 16vw, 70vw")}
				{posts.map((post) =>
					card(
						post.id,
						"slip",
						<a className="cv-body cv-slip" href={`#${post.id}`} draggable={false} data-handle="">
							<time className="cv-figure" dateTime={post.dateTime}>
								{post.date}
							</time>
							<span className="cv-slip__title">{post.title}</span>
							<span className="cv-slip__tag">Sample post</span>
						</a>,
					),
				)}
				{card(
					"work",
					"slip",
					<a className="cv-body cv-slip cv-slip--work" href="#work" draggable={false} data-handle="">
						<span className="cv-slip__title">Work</span>
						<span className="cv-slip__tag">Two roles, details to come</span>
					</a>,
				)}
			</div>
			<div className="cv-deskbar">
				<p className="cv-hint">Drag the cards around, or focus one and use the arrow keys.</p>
				<button type="button" className="cv-button" onClick={tidy}>
					Tidy the desk
				</button>
			</div>
		</section>
	);
}
