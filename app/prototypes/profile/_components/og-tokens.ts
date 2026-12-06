/**
 * The Vantage tokens from tokens.css, as sRGB for next/og, which cannot read
 * CSS variables or parse oklch. Keep in step with tokens.css.
 */
export const ogTokens = {
	paper: "#04090c", // --color-paper oklch(13.5% 0.012 235)
	ink: "#ebeff2", // --color-ink oklch(95% 0.006 230)
	muted: "#89949a", // --color-muted oklch(66% 0.016 230)
	rule: "#30393f", // --color-rule-2 oklch(34% 0.016 235)
	accent: "#bcf053", // --color-accent oklch(89% 0.19 126)
} as const;
