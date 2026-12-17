"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef } from "react";

const BANDS = "(max-width: 61.99rem)";

/**
 * The cut picture. It only says which slice is open (data-open on the list, data-active on the
 * slice); the CSS moves the cuts. A slice opens under the pointer, on keyboard focus or on a tap;
 * in the narrow layout also as it crosses the middle of the screen.
 */
export function Cut({ children, style }: { children: ReactNode; style?: CSSProperties }) {
	const ref = useRef<HTMLUListElement>(null);

	useEffect(() => {
		const stage = ref.current;
		if (!stage || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		const slices = [...stage.children] as HTMLElement[];
		const bands = window.matchMedia(BANDS);
		const stop = new AbortController();
		const on = { signal: stop.signal, passive: true };
		let open = -1;
		let crossed = -1;
		let timer = 0;

		const set = (index: number) => {
			window.clearTimeout(timer);
			if (index === open) return;
			open = index;
			if (index < 0) delete stage.dataset.open;
			else stage.dataset.open = String(index + 1);
			slices.forEach((slice, i) => slice.toggleAttribute("data-active", i === index));
		};
		const indexOf = (target: EventTarget | null) => slices.findIndex((slice) => target instanceof Node && slice.contains(target));
		const focused = () => {
			const el = document.activeElement;
			return el?.matches(":focus-visible") ? indexOf(el) : -1;
		};

		stage.addEventListener(
			"pointerover",
			(event) => {
				if (event.pointerType !== "mouse" || bands.matches) return;
				const index = indexOf(event.target);
				window.clearTimeout(timer);
				// A short wait, so a cursor passing through does not set every cut moving.
				timer = window.setTimeout(() => set(index), open < 0 ? 40 : 90);
			},
			on,
		);
		stage.addEventListener("pointerleave", () => !bands.matches && set(focused()), on);
		stage.addEventListener("click", (event) => set(indexOf(event.target)), on);
		stage.addEventListener("focusin", () => focused() >= 0 && set(focused()), on);
		stage.addEventListener("focusout", (event) => !bands.matches && indexOf(event.relatedTarget) < 0 && set(-1), on);
		document.addEventListener("pointerdown", (event) => event.pointerType !== "mouse" && !stage.contains(event.target as Node) && set(-1), on);

		// Bands: which one holds the middle of the screen, from the heights at rest so it never chases itself.
		let frame = 0;
		const cross = () => {
			frame = 0;
			const box = stage.getBoundingClientRect();
			const css = getComputedStyle(stage);
			let index = -1;
			let edge = box.top;
			const middle = window.innerHeight * 0.46;
			if (middle > box.top && middle < box.bottom) {
				const heights = slices.map((_, i) => Number(css.getPropertyValue(`--r${i + 1}`)));
				const unit = box.height / heights.reduce((sum, h) => sum + h, 0);
				index = heights.findIndex((h) => (edge += h * unit) > middle);
			}
			if (index !== crossed) {
				crossed = index;
				set(index);
			}
		};
		const queue = () => {
			if (bands.matches && !frame) frame = requestAnimationFrame(cross);
		};
		// Below the fold on load: the cuts start off their marks and settle the first time it is seen.
		if (!bands.matches && stage.getBoundingClientRect().top > window.innerHeight) stage.dataset.before = "";
		const near = new IntersectionObserver(([entry]) => {
			if (entry.intersectionRatio > 0.25) delete stage.dataset.before;
			if (entry.isIntersecting) {
				window.addEventListener("scroll", queue, on);
				queue();
			} else {
				window.removeEventListener("scroll", queue);
			}
		}, { threshold: [0, 0.26] });
		bands.addEventListener("change", () => { crossed = -1; set(-1); queue(); }, on);
		near.observe(stage);

		return () => {
			stop.abort();
			near.disconnect();
			window.clearTimeout(timer);
			cancelAnimationFrame(frame);
		};
	}, []);

	return (
		<ul className="b5__stage" ref={ref} style={style} role="list">
			{children}
		</ul>
	);
}
