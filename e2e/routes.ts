const PROJECT_SLUGS = [
	"vercel",
	"virgin-experience-days",
	"devzone",
	"enterprise-commerce",
	"listedai",
	"smaki-azji",
	"land-visualizer",
	"places-visited",
];

export const ROUTES = ["", "/projects", ...PROJECT_SLUGS.map((slug) => `/projects/${slug}`), "/about", "/dump"];
