import type { Palette } from "../palettes";

/** Keeps a route to the characters a slug can hold, so it is safe inside a CSS string. */
function clean(path: string) {
	return path
		.replace(/[^a-z0-9/_-]/gi, "")
		.replace(/\/{2,}/g, "/")
		.replace(/^\/+|\/+$/g, "");
}

/**
 * The prompt's working directory for a route below BASE, in the two forms a shell prompt uses:
 * the full path (bash `\w`, "~/projects/vercel") and its last segment (bash `\W`, "vercel").
 */
export function promptPaths(path: string) {
	const trimmed = clean(path);
	if (!trimmed) return { full: "~", base: "~" };
	return { full: `~/${trimmed}`, base: trimmed.split("/").pop() ?? trimmed };
}

/**
 * Frame 3 extras (Pager): the working directory for the prompt line in the nav. The nav is shared, so the frame
 * hands it the route as two CSS custom properties, rendered on the server: no script, no layout shift. The prompt
 * text it feeds is generated content with empty alt text, since the links already name the page.
 */
export function FrameV3({ palette, path }: { palette: Palette; path: string }) {
	void palette;
	const { full, base } = promptPaths(path);
	const css = `.sc[data-frame="3"]{--t-cwd:":${full}";--t-cwd-short:":${base}";}`;
	return <style>{css}</style>;
}
