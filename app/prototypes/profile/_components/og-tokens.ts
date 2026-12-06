/**
 * The Formwork drawing-pour tokens from tokens.css, as sRGB for next/og,
 * which cannot read CSS variables or parse oklch. Keep in step with tokens.css.
 */
export const ogTokens = {
	paper: "#f2eee6", // --color-paper oklch(95% 0.012 85)
	ink: "#151b24", // --color-ink oklch(22% 0.02 260)
	muted: "#484d56", // --color-muted oklch(42% 0.016 260)
	accent: "#cc1a0a", // --color-accent oklch(54% 0.21 30)
} as const;
