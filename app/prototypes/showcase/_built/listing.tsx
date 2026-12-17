"use client";

import { type ReactNode, useState } from "react";

/**
 * Layout 1: every project in one list of large names, with one screen beside it that shows
 * whichever row is under the pointer or has focus. Nothing but the picture depends on hovering.
 */
export function Listing({ rows }: { rows: { slug: string; text: ReactNode; screens: ReactNode }[] }) {
	const [active, setActive] = useState(rows[0]?.slug);
	return (
		<div className="listing">
			<ul className="listing__rows">
				{rows.map((row) => (
					<li
						key={row.slug}
						className="listing__row"
						data-active={row.slug === active ? "" : undefined}
						onPointerEnter={() => setActive(row.slug)}
						onFocus={() => setActive(row.slug)}
					>
						{row.text}
						<div className="listing__inline">{row.screens}</div>
					</li>
				))}
			</ul>
			<div className="listing__stage" aria-hidden="true">
				{rows.map((row) => (
					<div key={row.slug} className="listing__slide" data-active={row.slug === active ? "" : undefined}>
						{row.screens}
					</div>
				))}
			</div>
		</div>
	);
}
