import { expect, test } from "@playwright/test";

const MARKDOWN = { Accept: "text/markdown, text/html, */*" };

test.describe("content negotiation", () => {
	for (const [path, heading] of [
		["", "# Dawid Dao Xuan"],
		["/projects", "# Projects"],
		["/projects/vercel", "# Forward Deployed Engineer at Vercel"],
		["/about", "# About"],
		["/dump", "# Dump"],
	] as const) {
		test(`${path || "/"} answers Accept: text/markdown with Markdown`, async ({ request }) => {
			const res = await request.get(path || "/", { headers: MARKDOWN });
			expect(res.status()).toBe(200);
			expect(res.headers()["content-type"]).toContain("text/markdown");
			expect(res.headers().vary?.split(/,\s*/)).toContain("Accept");
			expect((await res.text()).startsWith(heading)).toBe(true);
		});
	}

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

	test("a page's .md URL, index.md and /md all answer with the twin", async ({ request }) => {
		for (const [path, heading] of [
			["/index.md", "# Dawid Dao Xuan"],
			["/about.md", "# About"],
			["/md/about", "# About"],
		] as const) {
			const res = await request.get(path);
			expect(res.headers()["content-type"], path).toContain("text/markdown");
			expect((await res.text()).startsWith(heading), path).toBe(true);
		}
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

	test("the Markdown and llms.txt carry stars, not commits, and ListedAI as an exited startup", async ({ request }) => {
		const home = await (await request.get("/", { headers: MARKDOWN })).text();
		const projects = await (await request.get("/projects", { headers: MARKDOWN })).text();
		const detail = await (await request.get("/projects/enterprise-commerce", { headers: MARKDOWN })).text();
		const llms = await (await request.get("/llms.txt")).text();
		for (const text of [home, projects, detail, llms]) {
			expect(text).toContain("708 stars on GitHub");
			expect(text).not.toMatch(/commits/i);
		}
		for (const text of [home, projects, llms]) expect(text).toContain("I co-founded it, built it and exited.");
		expect(projects).toContain("## Startup");
		expect(llms).toContain("## Startup");
	});

	test("an unknown page is still a 404", async ({ request }) => {
		const res = await request.get("/nope", { headers: MARKDOWN });
		expect(res.status()).toBe(404);
	});
});
