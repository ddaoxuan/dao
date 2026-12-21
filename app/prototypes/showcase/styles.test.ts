import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

// Every token and class in the showcase's CSS earns its place: nothing defined and never used,
// nothing used and never defined. Removing a feature then removes its styles too, or this fails.

const ROOT = __dirname;
/** Custom properties set outside the CSS: next/font sets the Geist variable, ui-sdk's Toast sets --toast-* while it runs. */
const external = (name: string) => name === "--font-geist-sans" || name.startsWith("--toast-");
/** A custom property definition: `--name:` not glued to a class name such as `.focus__sec--compact:last-of-type`. */
const DEFINITION = /(?<![\w-])(--[\w-]+)\s*:/g;

function files(dir: string, ext: RegExp): string[] {
	return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
		if (entry.name === "_shots" || entry.name === "node_modules") return [];
		const path = join(dir, entry.name);
		if (entry.isDirectory()) return files(path, ext);
		return ext.test(entry.name) && !entry.name.endsWith(".test.ts") ? [path] : [];
	});
}

const css = files(ROOT, /\.css$/).map((path) => ({
	path: relative(ROOT, path),
	text: readFileSync(path, "utf8").replace(/\/\*[\s\S]*?\*\//g, ""),
}));
const allCss = css.map((file) => file.text).join("\n");
const code = files(ROOT, /\.(ts|tsx)$/)
	.map((path) => readFileSync(path, "utf8"))
	.join("\n");

const unique = (values: Iterable<string>) => [...new Set(values)].sort();

describe("showcase styles", () => {
	it("uses every custom property it defines", () => {
		const defined = unique([...allCss.matchAll(DEFINITION)].map((m) => m[1]));
		const unused = defined.filter((name) => !allCss.includes(`var(${name}`) && !code.includes(`"${name}"`));
		expect(unused, "Defined in CSS but read nowhere: delete them, or use them.").toEqual([]);
	});

	it("defines every custom property it reads", () => {
		const read = unique([...allCss.matchAll(/var\((--[\w-]+)/g)].map((m) => m[1]));
		const definedInCss = new Set([...allCss.matchAll(DEFINITION)].map((m) => m[1]));
		const missing = read.filter((name) => !definedInCss.has(name) && !code.includes(`"${name}"`) && !external(name));
		expect(missing, "Read with var() but set nowhere: a typo, or a token that was removed.").toEqual([]);
	});

	it("uses every class it styles", () => {
		const unused = css.flatMap(({ path, text }) => {
			const classes = unique(
				[...text.replace(/url\([^)]*\)/g, "").matchAll(/\.(-?[a-zA-Z_][\w-]*)/g)]
					.map((m) => m[1])
					// Numbers like 0.5em also match a dot followed by a letter run: keep real class names only.
					.filter((name) => /[a-zA-Z]/.test(name[0])),
			);
			return classes
				.filter((name) => {
					if (new RegExp(`(?<![\\w-])${name}(?![\\w-])`).test(code)) return false;
					// Built in a template, e.g. `frame-band--${tone}` or `prose-${block.type}`.
					for (let i = name.length - 1; i > 0; i--) {
						if ((name[i] === "-" || name[i] === "_") && code.includes(`${name.slice(0, i + 1)}\${`)) return false;
					}
					return true;
				})
				.map((name) => `${path}: .${name}`);
		});
		expect(
			unused,
			"Styled in CSS but rendered by no component: delete the rule, or the component lost its class.",
		).toEqual([]);
	});
});
