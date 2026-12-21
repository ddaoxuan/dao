// The import rules for the site. The why behind each layer is in docs/decisions/architecture.md.
// Run with `pnpm check:arch`.

const S = "^app/prototypes/showcase/";
const FEATURES = "(_hero|_focus|_built|_article)";
/** Route files: everything in the showcase outside an underscore folder, except its stylesheets. */
const ROUTES = `${S}(?!_)[^]*\\.(ts|tsx)$`;
const CARD_IMAGE = `${S}projects/\\[slug\\]/opengraph-image\\.tsx$`;
const CARD_ROUTE = `${S}projects/\\[slug\\]/opengraph-image/card/route\\.ts$`;

/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
	forbidden: [
		{
			name: "no-circular",
			severity: "error",
			comment: "Imports flow one way, so no module reaches itself.",
			from: {},
			to: { circular: true },
		},
		{
			name: "showcase-stands-alone",
			severity: "error",
			comment:
				"The showcase is promoted as a whole: it imports nothing from the rest of app/, and nothing outside it imports it.",
			from: { path: S },
			to: { path: "^app/", pathNot: S },
		},
		{
			name: "site-leaves-showcase-alone",
			severity: "error",
			comment: "The current site does not reach into the showcase.",
			from: { path: "^app/", pathNot: S },
			to: { path: S },
		},
		{
			name: "data-is-content",
			severity: "error",
			comment: "_data holds facts and copy. It may use images and the site's paths (_lib/site), nothing that renders.",
			from: { path: `${S}_data/` },
			to: { path: S, pathNot: [`${S}_data/`, `${S}_images/`, `${S}_lib/site\\.ts$`] },
		},
		{
			name: "lib-is-headless",
			severity: "error",
			comment: "_lib holds helpers with no UI: they may read _data and _images, never components, features or routes.",
			from: { path: `${S}_lib/` },
			to: { path: S, pathNot: [`${S}_lib/`, `${S}_data/`, `${S}_images/`] },
		},
		{
			name: "components-are-shared",
			severity: "error",
			comment:
				"_components are the shared UI every page uses: they may not depend on one page's feature or on a route.",
			from: { path: `${S}_components/` },
			to: { path: [`${S}${FEATURES}/`, ROUTES] },
		},
		{
			name: "features-stand-alone",
			severity: "error",
			comment:
				"A feature (_hero, _focus, _built, _article) may use _components, _lib, _data and _images, never another feature. Share through _lib or _components.",
			from: { path: `${S}${FEATURES}/` },
			to: { path: `${S}${FEATURES}/`, pathNot: `${S}$1/` },
		},
		{
			name: "routes-are-leaves",
			severity: "error",
			comment:
				"Routes compose everything else, and nothing imports a route file. The one exception lets the card route import its image file (see docs/decisions/architecture.md).",
			from: { path: S, pathNot: CARD_ROUTE },
			to: { path: ROUTES },
		},
		{
			name: "card-route-imports-only-its-image",
			severity: "error",
			comment: "The card route may import its image file and no other route file.",
			from: { path: CARD_ROUTE },
			to: { path: ROUTES, pathNot: CARD_IMAGE },
		},
		{
			name: "no-dev-deps-in-the-site",
			severity: "error",
			comment: "Code that ships may not import a devDependency.",
			from: { path: "^app/", pathNot: "\\.(test|spec)\\.tsx?$|\\.mjs$" },
			to: { dependencyTypes: ["npm-dev"] },
		},
	],
	options: {
		doNotFollow: { path: "node_modules" },
		exclude: { path: "_shots" },
		tsConfig: { fileName: "tsconfig.json" },
		tsPreCompilationDeps: true,
		enhancedResolveOptions: {
			exportsFields: ["exports"],
			conditionNames: ["import", "require", "node", "default", "types"],
		},
	},
};
