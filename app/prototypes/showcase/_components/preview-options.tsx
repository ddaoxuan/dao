"use client";

import { usePathname, useSearchParams } from "next/navigation";

import { BACKDROPS } from "../_article/backdrop";

type Option = { param: string; label: string; initial: string; anchor?: string; values: readonly (readonly [string, string])[] };

/** Prototype only: every query param still being decided, per kind of page. Remove when the picks are made. */
const OPTIONS: Record<"home" | "article", Option> = {
	home: {
		param: "glyph",
		label: "Agents shape",
		initial: "5",
		anchor: "focus",
		values: [["1", "1"], ["2", "2"], ["3", "3"], ["4", "4 PR conveyor"], ["5", "5 software factory"]],
	},
	article: { param: "bg", label: "Background", initial: "0", values: BACKDROPS },
};

/**
 * Links for trying each value, keeping the rest of the query.
 * Plain links, so the page loads afresh: the canvases read the URL once.
 */
export function PreviewOptions({ kind }: { kind: "home" | "article" }) {
	const pathname = usePathname();
	const search = useSearchParams();
	const option = OPTIONS[kind];
	const given = search.get(option.param);
	const current = option.values.find(([id]) => id === given)?.[0] ?? option.initial;
	const to = (value: string) => {
		const next = new URLSearchParams(search);
		if (value === option.initial) next.delete(option.param);
		else next.set(option.param, value);
		const query = next.toString();
		return `${pathname}${query ? `?${query}` : ""}${option.anchor ? `#${option.anchor}` : ""}`;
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
								{name === id ? id : `${id} ${name}`}
							</a>
						))}
					</dd>
				</div>
			</dl>
		</nav>
	);
}
