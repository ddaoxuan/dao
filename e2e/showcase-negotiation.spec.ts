import { expect, test } from "@playwright/test";

const ROUTE = "/prototypes/showcase";
const MARKDOWN = { Accept: "text/markdown, text/html, */*" };

test.describe("content negotiation", () => {
	for (const [path, heading] of [
		["", "# Dawid Dao Xuan"],
		["/projects", "# Projects"],
		["/projects/vercel", "# Forward Deployed Engineer at Vercel"],
		["/about", "# About"],
		["/dump", "# Dump"],
		["/dump/what-a-software-factory-is", "# What a software factory is"],
	] as const) {
		test(`${path || "/"} answers Accept: text/markdown with Markdown`, async ({ request }) => {
			const res = await request.get(`${ROUTE}${path}`, { headers: MARKDOWN });
			expect(res.status()).toBe(200);
			expect(res.headers()["content-type"]).toContain("text/markdown");
			expect((await res.text()).startsWith(heading)).toBe(true);
		});
	}

	test("a browser still gets HTML, with a Link to the Markdown", async ({ request }) => {
		const res = await request.get(`${ROUTE}/projects`, { headers: { Accept: "text/html" } });
		expect(res.headers()["content-type"]).toContain("text/html");
		expect(res.headers().link).toContain(`<${ROUTE}/md/projects>; rel="alternate"; type="text/markdown"`);
	});

	test("every prototype response asks search engines not to index it", async ({ request }) => {
		for (const [path, headers] of [
			["", { Accept: "text/html" }],
			["/projects/enterprise-commerce", { Accept: "text/html" }],
			["/projects", MARKDOWN],
			["/md/about", {}],
			["/llms.txt", {}],
			["/opengraph-image", {}],
		] as const) {
			const res = await request.get(`${ROUTE}${path}`, { headers });
			expect(res.headers()["x-robots-tag"], path || "/").toBe("noindex, nofollow");
		}
		const html = await (await request.get(`${ROUTE}/about`)).text();
		expect(html).toContain('<meta name="robots" content="noindex, nofollow"/>');
	});

	test("llms.txt and OG images are not rewritten", async ({ request }) => {
		const llms = await request.get(`${ROUTE}/llms.txt`, { headers: MARKDOWN });
		expect(llms.headers()["content-type"]).toContain("text/plain");
		const og = await request.get(`${ROUTE}/opengraph-image`, { headers: MARKDOWN });
		expect(og.headers()["content-type"]).toContain("image/png");
	});

	test("the Markdown and llms.txt carry stars, not commits, and ListedAI as an exited startup", async ({ request }) => {
		const home = await (await request.get(ROUTE, { headers: MARKDOWN })).text();
		const projects = await (await request.get(`${ROUTE}/projects`, { headers: MARKDOWN })).text();
		const detail = await (await request.get(`${ROUTE}/projects/enterprise-commerce`, { headers: MARKDOWN })).text();
		const llms = await (await request.get(`${ROUTE}/llms.txt`)).text();
		for (const text of [home, projects, detail, llms]) {
			expect(text).toContain("708 stars on GitHub");
			expect(text).not.toMatch(/commits/i);
		}
		for (const text of [home, projects, llms]) expect(text).toContain("I co-founded it, built it and exited.");
		expect(projects).toContain("## Startup");
		expect(llms).toContain("## Startup");
	});

	test("an unknown page is still a 404", async ({ request }) => {
		const res = await request.get(`${ROUTE}/nope`, { headers: MARKDOWN });
		expect(res.status()).toBe(404);
	});
});
