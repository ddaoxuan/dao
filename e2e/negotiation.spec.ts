import { expect, test } from "@playwright/test";

import { ROUTES } from "./routes";

const SITE = "https://www.daoxuan.dev";
const MARKDOWN = { Accept: "text/markdown, text/html, */*" };

test("Accept: text/markdown answers every page with its twin", async ({ request }) => {
	for (const path of ROUTES) {
		const at = path || "/";
		const res = await request.get(at, { headers: MARKDOWN });
		expect(res.status(), at).toBe(200);
		expect(res.headers()["content-type"], at).toContain("text/markdown");
		expect(res.headers().vary?.split(/,\s*/), at).toContain("Accept");
		expect(res.headers().link, at).toBe(`<${SITE}${path}>; rel="canonical"`);
		const body = await res.text();
		expect(body.startsWith("# "), at).toBe(true);

		const twin = await request.get(`/md${path}`);
		expect(twin.status(), `/md${path}`).toBe(200);
		expect(twin.headers().link, `/md${path}`).toBe(`<${SITE}${path}>; rel="canonical"`);
		expect(await twin.text(), `/md${path} is the negotiated body`).toBe(body);
	}
});

test("a browser still gets HTML, with a Link to the Markdown", async ({ request }) => {
	for (const [path, twin] of [
		["/", "/md"],
		["/projects", "/md/projects"],
	] as const) {
		const res = await request.get(path, { headers: { Accept: "text/html" } });
		expect(res.headers()["content-type"], path).toContain("text/html");
		expect(res.headers().link, path).toContain(`<${twin}>; rel="alternate"; type="text/markdown"`);
	}
});

test(".md URLs and /index.md answer with the same body as the /md twin", async ({ request }) => {
	for (const [alias, twin] of [
		["/index.md", "/md"],
		["/about.md", "/md/about"],
		["/projects/vercel.md", "/md/projects/vercel"],
	] as const) {
		const res = await request.get(alias);
		expect(res.status(), alias).toBe(200);
		expect(res.headers()["content-type"], alias).toContain("text/markdown");
		const body = await res.text();
		expect(body.startsWith("# "), alias).toBe(true);
		expect(body, `${alias} is ${twin}`).toBe(await (await request.get(twin)).text());
	}
});

test("an unknown path is a 404: Markdown for agents, pointing at llms.txt; HTML for browsers", async ({ request }) => {
	for (const path of ["/nope", "/projects/nope", "/md/nope"]) {
		const res = await request.get(path, { headers: { Accept: "text/markdown" } });
		expect(res.status(), path).toBe(404);
		expect(res.headers()["content-type"], path).toContain("text/markdown");
		const body = await res.text();
		expect(body.startsWith("# "), path).toBe(true);
		expect(body, path).toContain(`${SITE}/llms.txt`);
	}
	const html = await request.get("/nope", { headers: { Accept: "text/html" } });
	expect(html.status()).toBe(404);
	expect(html.headers()["content-type"]).toContain("text/html");
});

test("no response asks search engines to stay away", async ({ request }) => {
	for (const [path, headers] of [
		["/", { Accept: "text/html" }],
		["/projects/enterprise-commerce", { Accept: "text/html" }],
		["/projects", MARKDOWN],
		["/nope", MARKDOWN],
		["/md/about", {}],
		["/llms.txt", {}],
		["/llms-full.txt", {}],
		["/sitemap.xml", {}],
		["/opengraph-image", {}],
	] as const) {
		const res = await request.get(path, { headers });
		expect(res.headers()["x-robots-tag"], path).toBeUndefined();
	}
});

test("files, images and internals are not rewritten", async ({ request }) => {
	const html = await (await request.get("/projects/smaki-azji")).text();
	const script = html.match(/\/_next\/static\/[^"]+\.js/)?.[0];
	const image = html.match(/\/_next\/image\?[^" ]+/)?.[0].replaceAll("&amp;", "&");
	if (!script || !image) throw new Error("the page names no script or no optimised image");
	for (const [path, type] of [
		["/llms.txt", "text/plain"],
		["/sitemap.xml", "application/xml"],
		["/icon.svg", "image/svg+xml"],
		["/apple-icon.png", "image/png"],
		["/opengraph-image", "image/png"],
		["/projects/opengraph-image", "image/png"],
		[script, "application/javascript"],
		[image, "image/"],
	] as const) {
		const res = await request.get(path, { headers: MARKDOWN });
		expect(res.status(), path).toBe(200);
		expect(res.headers()["content-type"], path).toContain(type);
	}
	const insights = await request.get("/_vercel/insights/view", { headers: MARKDOWN });
	expect(insights.headers()["content-type"]).not.toContain("text/markdown");
});

test("the old prototype URLs redirect permanently to the root", async ({ request }) => {
	for (const [from, to] of [
		["/prototypes/showcase", "/"],
		["/prototypes/showcase/about", "/about"],
		["/prototypes/showcase/about.md", "/about.md"],
		["/prototypes/showcase/llms.txt", "/llms.txt"],
	] as const) {
		const res = await request.get(from, { maxRedirects: 0, headers: MARKDOWN });
		expect(res.status(), from).toBe(308);
		expect(res.headers().location, from).toBe(to);
	}
});
