"use client";

import { usePathname, useSearchParams } from "next/navigation";

import { DEFAULT_BUILT } from "../_built/variants";

type Option = { param: string; label: string; anchor: string; initial: string; home?: boolean; values: [value: string, name: string][] };

/** Every query param the prototype answers to. Remove this block when the design is settled. */
const OPTIONS: Option[] = [
	{
		param: "built",
		label: "Things I’ve built",
		anchor: "projects",
		initial: DEFAULT_BUILT,
		home: true,
		values: [["1", "list + screen"], ["2", "wall"], ["3", "poster"], ["0", "old cards"]],
	},
	{
		param: "hero",
		label: "Hero",
		anchor: "top",
		initial: "3",
		home: true,
		values: [["1", "1"], ["2", "2"], ["3", "particle face"], ["4", "4"], ["5", "5"], ["0", "photo"]],
	},
	{
		param: "glyph",
		label: "Agents shape",
		anchor: "focus",
		initial: "4",
		home: true,
		values: [["1", "1"], ["2", "2"], ["3", "3"], ["4", "PR conveyor"]],
	},
	{
		param: "frame",
		label: "Frame",
		anchor: "top",
		initial: "3",
		values: [["0", "none"], ["1", "1"], ["2", "2"], ["3", "terminal"], ["4", "4"], ["5", "5"], ["6", "6"]],
	},
	{ param: "hover", label: "Hover", anchor: "top", initial: "0", values: [["0", "dotted rule"], ["1", "tint only"]] },
];

/**
 * Prototype only: links for trying each variant, keeping the rest of the query as it is.
 * Plain links, so the page loads afresh: the particle canvas and the hover script read the URL once.
 */
export function PreviewOptions({ home }: { home: boolean }) {
	const pathname = usePathname();
	const search = useSearchParams();
	const to = (option: Option, value: string) => {
		const next = new URLSearchParams(search);
		if (value === option.initial) next.delete(option.param);
		else next.set(option.param, value);
		const query = next.toString();
		return `${pathname}${query ? `?${query}` : ""}#${option.anchor}`;
	};
	return (
		<nav className="preview-options" aria-label="Preview options">
			<p className="preview-options__title">Preview options</p>
			<dl>
				{OPTIONS.filter((option) => home || !option.home).map((option) => {
					const given = search.get(option.param);
					const current = option.values.some(([value]) => value === given) ? given : option.initial;
					return (
						<div key={option.param}>
							<dt>
								{option.label} <code>?{option.param}=</code>
							</dt>
							<dd>
								{option.values.map(([value, name]) => (
									<a key={value} href={to(option, value)} aria-current={value === current ? "true" : undefined}>
										{name === value ? value : `${value} ${name}`}
									</a>
								))}
							</dd>
						</div>
					);
				})}
			</dl>
		</nav>
	);
}
