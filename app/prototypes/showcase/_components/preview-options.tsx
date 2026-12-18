"use client";

import { usePathname, useSearchParams } from "next/navigation";

import { BACKDROPS } from "../_article/backdrop";

/** Prototype only: the one query param still being decided. Remove when the pick is made. */
const OPTION = { param: "bg", label: "Background", initial: "0", values: BACKDROPS };

/**
 * Links for trying each value, keeping the rest of the query.
 * Plain links, so the page loads afresh: the canvas reads the URL once.
 */
export function PreviewOptions() {
	const pathname = usePathname();
	const search = useSearchParams();
	const option = OPTION;
	const given = search.get(option.param);
	const current = option.values.find(([id]) => id === given)?.[0] ?? option.initial;
	const to = (value: string) => {
		const next = new URLSearchParams(search);
		if (value === option.initial) next.delete(option.param);
		else next.set(option.param, value);
		const query = next.toString();
		return `${pathname}${query ? `?${query}` : ""}`;
	};
	return (
		<nav className="preview-options" aria-label="Preview options">
			<p className="preview-options__title">Preview options</p>
			<dl>
				<div>
					<dt>
						{option.label} <code>?{option.param}=</code>
					</dt>
					<dd>
						{option.values.map(([id, name]) => (
							<a key={id} href={to(id)} aria-current={id === current ? "true" : undefined}>
								{`${id} ${name}`}
							</a>
						))}
					</dd>
				</div>
			</dl>
		</nav>
	);
}
