"use client";

import { type ReactNode, useEffect, useRef } from "react";

/**
 * The step list for pillars v3. The step crossing a line 40% down the viewport is the
 * current one: one indicator slides to it (transform only) and the others dim. Nothing
 * changes size, so marking a step never moves the layout. Without JavaScript every step
 * shows at full strength and the indicator stays hidden.
 */
export function StepList({ children, className }: { children: ReactNode; className?: string }) {
	const listRef = useRef<HTMLOListElement>(null);

	useEffect(() => {
		const list = listRef.current;
		if (!list) return;
		const steps = Array.from(list.querySelectorAll<HTMLElement>(":scope > li"));
		if (steps.length === 0) return;

		let current: HTMLElement | null = null;
		const place = () => {
			if (!current) return;
			list.style.setProperty("--pv3-y", `${current.offsetTop}px`);
			list.style.setProperty("--pv3-h", `${current.offsetHeight}`);
		};
		const update = () => {
			const line = window.innerHeight * 0.4;
			let next = steps[0];
			for (const step of steps) {
				if (step.getBoundingClientRect().top <= line) next = step;
			}
			if (next === current) return;
			current?.removeAttribute("data-current");
			next.setAttribute("data-current", "");
			current = next;
			place();
		};

		const observer = new IntersectionObserver(update, {
			rootMargin: "-40% 0px -60% 0px",
			threshold: 0,
		});
		for (const step of steps) observer.observe(step);

		// A fast fling can carry a step past the line between observer checks.
		let frame = 0;
		const onScroll = () => {
			if (frame) return;
			frame = requestAnimationFrame(() => {
				frame = 0;
				update();
			});
		};
		window.addEventListener("scroll", onScroll, { passive: true });
		const ro = new ResizeObserver(place);
		ro.observe(list);

		update();
		list.setAttribute("data-spy", "");
		return () => {
			observer.disconnect();
			ro.disconnect();
			window.removeEventListener("scroll", onScroll);
			cancelAnimationFrame(frame);
			list.removeAttribute("data-spy");
			current?.removeAttribute("data-current");
		};
	}, []);

	return (
		<ol ref={listRef} className={className}>
			{children}
		</ol>
	);
}
