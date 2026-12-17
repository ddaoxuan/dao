"use client";

import { useSearchParams } from "next/navigation";

import { BASE } from "../_lib/site";

const GLYPHS = [["1", "1"], ["2", "2"], ["3", "3"], ["4", "4 PR conveyor"]] as const;
const DEFAULT_GLYPH = "4";

/**
 * Prototype only: links for trying each dot shape beside the agents section. Remove when one is picked.
 * Plain links, so the page loads afresh: the particle canvas reads the URL once.
 */
export function PreviewOptions() {
	const given = useSearchParams().get("glyph");
	const current = GLYPHS.find(([id]) => id === given)?.[0] ?? DEFAULT_GLYPH;
	return (
		<nav className="preview-options" aria-label="Preview options">
			<p className="preview-options__title">Preview options</p>
			<dl>
				<div>
					<dt>
						Agents shape <code>?glyph=</code>
					</dt>
					<dd>
						{GLYPHS.map(([id, name]) => (
							<a key={id} href={`${BASE}${id === DEFAULT_GLYPH ? "" : `?glyph=${id}`}#focus`} aria-current={id === current ? "true" : undefined}>
								{name}
							</a>
						))}
					</dd>
				</div>
			</dl>
		</nav>
	);
}
