"use client";

import { Toggle } from "@ui-sdk/react/toggle";
import { useState } from "react";

/**
 * The word ticker for pillars v4: one list for screen readers, a hidden copy so the
 * loop has no seam, and a toggle that stops the motion (WCAG 2.2.2). Hover and focus
 * inside the band pause it too (CSS). Under reduced motion the words sit still and
 * the toggle is hidden.
 */
export function Ticker({ words }: { words: readonly string[] }) {
	const [paused, setPaused] = useState(false);

	return (
		<div className="pv4-ticker" data-paused={paused ? "" : undefined}>
			<div className="pv4-viewport">
				<div className="pv4-track">
					<ul className="pv4-words" aria-label="What the work involves">
						{words.map((word) => (
							<li key={word}>{word}</li>
						))}
					</ul>
					<ul className="pv4-words pv4-words--copy" aria-hidden="true">
						{words.map((word) => (
							<li key={word}>{word}</li>
						))}
					</ul>
				</div>
			</div>
			<Toggle className="pv4-toggle" aria-label="Pause the word ticker" pressed={paused} onPressedChange={setPaused}>
				<svg className="pv4-toggle__icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
					{paused ? (
						<path d="M5 3.5v9l7.5-4.5z" fill="currentColor" />
					) : (
						<path d="M4.5 3.5h2.5v9H4.5zM9 3.5h2.5v9H9z" fill="currentColor" />
					)}
				</svg>
			</Toggle>
		</div>
	);
}
