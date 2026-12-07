"use client";

import { useEffect, useState } from "react";

type Item = { id: string; label: string; count?: number };

/**
 * The section index in the identity column. Server-rendered as plain anchors,
 * so it works without script; on the client an IntersectionObserver marks the
 * section currently crossing the reading line.
 */
export function SectionIndex({ items }: { items: readonly Item[] }) {
	const [current, setCurrent] = useState<string | null>(null);

	useEffect(() => {
		const targets = items
			.map((item) => document.getElementById(item.id))
			.filter((el): el is HTMLElement => el !== null);
		if (!targets.length || !("IntersectionObserver" in window)) return;

		const visible = new Set<string>();
		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) visible.add(entry.target.id);
					else visible.delete(entry.target.id);
				}
				// The first section, in page order, that crosses the reading line.
				const first = items.find((item) => visible.has(item.id));
				if (first) setCurrent(first.id);
			},
			{ rootMargin: "-35% 0px -60% 0px" },
		);
		for (const target of targets) observer.observe(target);
		return () => observer.disconnect();
	}, [items]);

	return (
		<nav className="sp-index" aria-label="Sections">
			<ol>
				{items.map((item) => (
					<li key={item.id}>
						<a
							href={`#${item.id}`}
							aria-current={current === item.id ? "location" : undefined}
						>
							<span className="sp-index__label">{item.label}</span>
							{item.count ? (
								<span className="sp-index__count figure">{item.count}</span>
							) : null}
						</a>
					</li>
				))}
			</ol>
		</nav>
	);
}
