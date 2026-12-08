"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

export type TocItem = { id: string; text: string };

/**
 * "On this page" with scrollspy: the section whose heading last crossed the upper
 * part of the viewport is marked current. Without JavaScript it is a list of anchors.
 */
export function Toc({ items }: { items: TocItem[] }) {
	const [active, setActive] = useState<string | null>(null);
	const listRef = useRef<HTMLOListElement>(null);

	// One indicator slides between items (transform only), so marking a section never
	// changes any item's size: no reflow, no layout shift.
	useLayoutEffect(() => {
		const list = listRef.current;
		if (!list) return;
		const place = () => {
			const link = active ? list.querySelector<HTMLElement>(`a[href="#${CSS.escape(active)}"]`) : null;
			if (!link) {
				list.style.setProperty("--toc-on", "0");
				return;
			}
			list.style.setProperty("--toc-y", `${link.offsetTop}px`);
			list.style.setProperty("--toc-h", `${link.offsetHeight}`);
			list.style.setProperty("--toc-on", "1");
		};
		place();
		const ro = new ResizeObserver(place);
		ro.observe(list);
		return () => ro.disconnect();
	}, [active]);

	useEffect(() => {
		const headings = items
			.map((item) => document.getElementById(item.id))
			.filter((el): el is HTMLElement => el !== null);
		if (headings.length === 0) return;

		const update = () => {
			// The current section is the last heading above a line 30% down the viewport.
			const line = window.innerHeight * 0.3;
			let current = headings[0].id;
			for (const heading of headings) {
				if (heading.getBoundingClientRect().top <= line) current = heading.id;
			}
			// At the bottom of the page the last section may never reach the line; it is the one being read.
			const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
			const last = headings[headings.length - 1];
			if (atBottom && last.getBoundingClientRect().top < window.innerHeight) current = last.id;
			setActive(current);
		};

		const observer = new IntersectionObserver(update, {
			rootMargin: "0px 0px -70% 0px",
			threshold: [0, 1],
		});
		for (const heading of headings) observer.observe(heading);

		// A jump (an anchor, a fast fling) can carry a heading past the band between two
		// observer checks, so a frame-throttled scroll listener covers that case too.
		let frame = 0;
		const onScroll = () => {
			if (frame) return;
			frame = requestAnimationFrame(() => {
				frame = 0;
				update();
			});
		};
		window.addEventListener("scroll", onScroll, { passive: true });
		update();
		return () => {
			observer.disconnect();
			window.removeEventListener("scroll", onScroll);
			cancelAnimationFrame(frame);
		};
	}, [items]);

	return (
		<nav className="toc" aria-label="On this page">
			<p className="toc__title">On this page</p>
			<ol ref={listRef}>
				{items.map((item) => (
					<li key={item.id}>
						<a
							href={`#${item.id}`}
							aria-current={active === item.id ? "true" : undefined}
							data-active={active === item.id ? "" : undefined}
						>
							{item.text}
						</a>
					</li>
				))}
			</ol>
		</nav>
	);
}
