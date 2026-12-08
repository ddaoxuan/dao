/**
 * The page tokens from tokens.css, as sRGB for next/og, which cannot read CSS
 * variables or parse oklch. Keep in step with tokens.css.
 */
export const ogTokens = {
	paper: "#090a0d", // --color-paper oklch(14.5% 0.006 255)
	ink: "#edeff1", // --color-ink oklch(95% 0.004 255)
	muted: "#8e9398", // --color-muted oklch(66% 0.01 255)
	rule: "#2b2e32", // --color-rule oklch(30% 0.008 255)
	/** --heat-0 to --heat-4: paper-3 warming to the accent oklch(74% 0.15 38). */
	heat: ["#1a1d21", "#583125", "#934d37", "#ca6a4c", "#f98662"],
} as const;
