// Oxlint rules for app/prototypes/showcase that no built-in rule covers. `.oxlintrc.json` loads this file as a
// JS plugin. The why behind each rule is in docs/decisions/architecture.md, Rules the tools hold.

/** A hex colour at the end of a string, or a colour function at its start. */
const COLOUR_LITERAL = /#[0-9a-fA-F]{3}([0-9a-fA-F]{3})?([0-9a-fA-F]{2})?$|^\s*(rgba?|hsla?|oklch|oklab)\(/;
/** A colour function with a number in it, anywhere in a template string. */
const COLOUR_TEMPLATE = /(^|[^\w$])(rgba?|hsla?|oklch|oklab)\(\s*\d/;

const COLOUR = "Colours come from the CSS tokens: read them with tokenRgb() from _lib/dots (see DESIGN.md, Particles).";
const STATIC = "Showcase pages are static: they read no query string (see docs/decisions/architecture.md).";

const plugin = {
	meta: { name: "showcase" },
	rules: {
		"no-colour-literal": {
			meta: { type: "problem", docs: { description: "Ban colour literals; colours come from the CSS tokens." } },
			create(context) {
				return {
					Literal(node) {
						if (typeof node.value === "string" && COLOUR_LITERAL.test(node.value))
							context.report({ node, message: COLOUR });
					},
					TemplateElement(node) {
						if (COLOUR_TEMPLATE.test(node.value.raw)) context.report({ node, message: COLOUR });
					},
				};
			},
		},
		"no-query-string": {
			meta: { type: "problem", docs: { description: "Ban reading the query string, so every page builds as static." } },
			create(context) {
				return {
					Identifier(node) {
						if (node.name === "searchParams") context.report({ node, message: STATIC });
					},
					NewExpression(node) {
						if (node.callee.type === "Identifier" && node.callee.name === "URLSearchParams")
							context.report({ node, message: STATIC });
					},
				};
			},
		},
	},
};

export default plugin;
