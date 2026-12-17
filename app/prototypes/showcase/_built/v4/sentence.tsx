"use client";

import { type ReactNode, useEffect, useRef } from "react";

/** Room above the text (the gap under the heading) that an opened window may use. */
const HEADROOM = 56;
const GAP = 10;

/**
 * The list that holds the running text. It reads the same without this script, which does three
 * things: works out where each window opens (just above its project's first line or, at the top of
 * the text, just under its last, so it never covers the words it belongs to), lets the windows
 * develop as they scroll in, and rests the slow pan while the text is off screen.
 */
export function Sentence({ children }: { children: ReactNode }) {
	const ref = useRef<HTMLUListElement>(null);

	useEffect(() => {
		const root = ref.current;
		if (!root) return;

		const place = () => {
			const box = root.getBoundingClientRect();
			for (const item of root.querySelectorAll<HTMLElement>(".b4__item")) {
				const slot = item.querySelector<HTMLElement>(".b4__slot[data-opens]");
				const lines = item.getClientRects();
				const first = item.querySelector(".b4__name")?.getClientRects()[0];
				if (!slot || !first || lines.length === 0) continue;
				const at = slot.getBoundingClientRect();
				const width = Number.parseFloat(getComputedStyle(item).getPropertyValue("--b4-open")) || 0;
				const height = width * 0.625;
				const left = Math.min(Math.max(at.left - box.left + at.width / 2 - width / 2, 0), box.width - width);
				const above = first.top - box.top + HEADROOM >= height + GAP;
				const bottom = above ? first.top - GAP : lines[lines.length - 1].bottom + GAP + height;
				slot.style.setProperty("--dx", `${left - (at.left - box.left)}px`);
				slot.style.setProperty("--dy", `${bottom - at.bottom}px`);
			}
		};
		const ro = new ResizeObserver(place);
		ro.observe(root);
		document.fonts?.ready.then(place);

		const live = new IntersectionObserver(([entry]) => root.toggleAttribute("data-live", entry.isIntersecting));
		live.observe(root);

		// Only when the text is still below the fold, so nothing that has been seen goes blank.
		const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		let develop: IntersectionObserver | undefined;
		if (!still && root.getBoundingClientRect().top > window.innerHeight) {
			root.dataset.armed = "";
			develop = new IntersectionObserver(
				(entries) => {
					for (const entry of entries) {
						if (!entry.isIntersecting) continue;
						(entry.target as HTMLElement).dataset.seen = "";
						develop?.unobserve(entry.target);
					}
				},
				{ rootMargin: "0px 0px -12% 0px" },
			);
			for (const slot of root.querySelectorAll(".b4__slot")) develop.observe(slot);
		}

		return () => {
			ro.disconnect();
			live.disconnect();
			develop?.disconnect();
			delete root.dataset.armed;
		};
	}, []);

	return (
		// The role stays: Safari drops list semantics from a list without markers.
		<ul className="b4" role="list" ref={ref}>
			{children}
		</ul>
	);
}
