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

	test("llms.txt and OG images are not rewritten", async ({ request }) => {
		const llms = await request.get(`${ROUTE}/llms.txt`, { headers: MARKDOWN });
		expect(llms.headers()["content-type"]).toContain("text/plain");
		const og = await request.get(`${ROUTE}/opengraph-image`, { headers: MARKDOWN });
		expect(og.headers()["content-type"]).toContain("image/png");
	});

	test("an unknown page is still a 404", async ({ request }) => {
		const res = await request.get(`${ROUTE}/nope`, { headers: MARKDOWN });
		expect(res.status()).toBe(404);
	});
});
