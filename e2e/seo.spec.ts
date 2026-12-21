import { type Page, expect, test } from "@playwright/test";

const SITE = "https://www.daoxuan.dev";

// Every page: path, its own title (before the template), and whether it is the home page.
const PAGES = [
	["", "Dawid Dao Xuan · Forward Deployed Engineer at Vercel"],
	["/projects", "Projects · Dawid Dao Xuan"],
	["/projects/vercel", "Forward Deployed Engineer at Vercel · Dawid Dao Xuan"],
	["/projects/virgin-experience-days", "Senior Developer at Virgin Experience Days · Dawid Dao Xuan"],
	["/projects/enterprise-commerce", "Blazity/enterprise-commerce · Dawid Dao Xuan"],
	["/projects/smaki-azji", "Smaki Azji · Dawid Dao Xuan"],
	["/about", "About · Dawid Dao Xuan"],
	["/dump", "Dump · Dawid Dao Xuan"],
] as const;

const meta = (page: Page, attr: "name" | "property", key: string) =>
	page.locator(`head meta[${attr}="${key}"]`).first().getAttribute("content");

/** Width and height from a PNG's IHDR chunk. */
function pngSize(body: Buffer): { width: number; height: number } {
	expect(body.subarray(1, 4).toString("ascii")).toBe("PNG");
	return { width: body.readUInt32BE(16), height: body.readUInt32BE(20) };
}

test.describe("metadata on every page", () => {
	for (const [path, title] of PAGES) {
		test(`${path || "/"}: title, description, canonical, Markdown twin, Open Graph, X and robots`, async ({ page }) => {
			await page.goto(path || "/");
			const url = `${SITE}${path}`;
			await expect(page).toHaveTitle(title);
			expect((await meta(page, "name", "description"))?.length).toBeGreaterThan(40);
			await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute("href", url);
			await expect(page.locator('head link[rel="alternate"][type="text/markdown"]')).toHaveAttribute(
				"href",
				`${SITE}/md${path}`,
			);
			await expect(page.locator('head meta[name="robots"]')).toHaveAttribute(
				"content",
				"index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1",
			);

			expect(await meta(page, "property", "og:url")).toBe(url);
			expect(await meta(page, "property", "og:site_name")).toBe("Dawid Dao Xuan");
			expect(await meta(page, "property", "og:locale")).toBe("en_GB");
			expect(await meta(page, "property", "og:title")).toBe(title.replace(/ · Dawid Dao Xuan$/, ""));
			expect(await meta(page, "property", "og:description")).toBe(await meta(page, "name", "description"));
			expect(await meta(page, "property", "og:image")).toMatch(new RegExp(`^${SITE}${path}/opengraph-image`));
			expect(await meta(page, "property", "og:image:width")).toBe("1200");
			expect(await meta(page, "property", "og:image:height")).toBe("1200");
			expect((await meta(page, "property", "og:image:alt"))?.length).toBeGreaterThan(5);

			// The small card: a square picture beside the title, which the platform prints.
			expect(await meta(page, "name", "twitter:card")).toBe("summary");
			expect(await meta(page, "name", "twitter:site")).toBe("@dawiddaoxuan");
			expect(await meta(page, "name", "twitter:creator")).toBe("@dawiddaoxuan");
			expect(await meta(page, "name", "twitter:title")).toBe(await meta(page, "property", "og:title"));
			expect(await meta(page, "name", "twitter:image")).toBe(await meta(page, "property", "og:image"));

			await expect(page.locator('head link[rel="icon"][type="image/svg+xml"]')).toHaveAttribute(
				"href",
				new RegExp(`^/icon.svg`),
			);
			await expect(page.locator('head link[rel="apple-touch-icon"]')).toHaveAttribute(
				"href",
				new RegExp(`^/apple-icon.png`),
			);
			await expect(page.locator('head link[rel~="icon"], head link[rel="shortcut icon"]')).toHaveCount(1);
		});

		test(`${path || "/"}: its card is a 1200 × 1200 PNG`, async ({ page, request }) => {
			await page.goto(path || "/");
			const image = new URL((await meta(page, "property", "og:image")) ?? "");
			const res = await request.get(`${image.pathname}${image.search}`);
			expect(res.status()).toBe(200);
			expect(res.headers()["content-type"]).toBe("image/png");
			const body = await res.body();
			expect(pngSize(body)).toEqual({ width: 1200, height: 1200 });
			// X's limit for a card image.
			expect(body.length).toBeLessThan(5 * 1024 * 1024);
		});

		test(`${path || "/"}: JSON-LD names the site and the same person, and no place`, async ({ page }) => {
			await page.goto(path || "/");
			const scripts = await page.locator('script[type="application/ld+json"]').allTextContents();
			expect(scripts).toHaveLength(1);
			const ld = JSON.parse(scripts[0]);
			const types = (ld["@graph"] as { "@type": string }[]).map((node) => node["@type"]);
			expect(types.slice(0, 2)).toEqual(["WebSite", "Person"]);
			expect(scripts[0]).toContain(`"@id":"${SITE}#person"`);
			expect(scripts[0]).not.toMatch(/"(address|location|homeLocation)"/);
		});
	}

	test("a slug with no page has no card either", async ({ request }) => {
		expect((await request.get("/projects/nope/opengraph-image")).status()).toBe(404);
		expect((await request.get("/dump/nope/opengraph-image")).status()).toBe(404);
	});
});

test.describe("crawl", () => {
	test("robots.txt lets everything be crawled and names the sitemap", async ({ request }) => {
		const res = await request.get("/robots.txt");
		expect(res.status()).toBe(200);
		const text = await res.text();
		expect(text).toMatch(/User-Agent: \*\nAllow: \//);
		expect(text).toContain(`Sitemap: ${SITE}/sitemap.xml`);
		expect(text).not.toContain("Disallow");
	});

	test("the sitemap lists every page at its root URL", async ({ request }) => {
		const res = await request.get("/sitemap.xml");
		expect(res.status()).toBe(200);
		const urls = [...(await res.text()).matchAll(/<loc>([^<]*)<\/loc>/g)].map((match) => match[1]);
		const paths = [
			"",
			"/projects",
			"/projects/vercel",
			"/projects/virgin-experience-days",
			"/projects/devzone",
			"/projects/enterprise-commerce",
			"/projects/listedai",
			"/projects/smaki-azji",
			"/projects/land-visualizer",
			"/projects/places-visited",
			"/about",
			"/dump",
		];
		expect(urls.sort()).toEqual(paths.map((path) => `${SITE}${path}`).sort());
	});

	test("no favicon.ico is served", async ({ request }) => {
		expect((await request.get("/favicon.ico")).status()).toBe(404);
	});
});

test.describe("Markdown for agents", () => {
	test("a twin names its page as canonical and is not held out of search", async ({ request }) => {
		for (const [path] of PAGES) {
			const res = await request.get(`/md${path}`);
			expect(res.headers().link, path).toBe(`<${SITE}${path}>; rel="canonical"`);
			expect(res.headers()["x-robots-tag"], path).toBeUndefined();
		}
	});

	test("a negotiated response is the twin: it names the page as canonical, not itself as an alternate", async ({
		request,
	}) => {
		for (const [path] of PAGES) {
			const res = await request.get(path || "/", { headers: { Accept: "text/markdown, text/html, */*" } });
			expect(res.headers()["content-type"], path).toContain("text/markdown");
			expect(res.headers().link, path).toBe(`<${SITE}${path}>; rel="canonical"`);
		}
	});

	test("a page's Markdown is also at its URL plus .md", async ({ request }) => {
		for (const [path, md] of [
			["/index.md", "# Dawid Dao Xuan"],
			["/projects.md", "# Projects"],
			["/projects/vercel.md", "# Forward Deployed Engineer at Vercel"],
			["/projects/virgin-experience-days.md", "# Senior Developer at Virgin Experience Days"],
		] as const) {
			const res = await request.get(path || "/");
			expect(res.status(), path).toBe(200);
			expect(res.headers()["content-type"], path).toContain("text/markdown");
			expect((await res.text()).startsWith(md), path).toBe(true);
		}
	});

	test("a path with no page answers an agent with a Markdown 404 that points to llms.txt", async ({ request }) => {
		for (const path of ["/nope", "/projects/nope", "/md/nope"]) {
			const res = await request.get(path || "/", { headers: { Accept: "text/markdown" } });
			expect(res.status(), path).toBe(404);
			expect(res.headers()["content-type"], path).toContain("text/markdown");
			const body = await res.text();
			expect(body.startsWith("# Not found"), path).toBe(true);
			expect(body, path).toContain(`${SITE}/llms.txt`);
		}
		const html = await request.get("/nope");
		expect(html.status()).toBe(404);
		expect(html.headers()["content-type"]).toContain("text/html");
	});

	test("llms.txt and llms-full.txt are plain text and list root URLs", async ({ request }) => {
		for (const file of ["/llms.txt", "/llms-full.txt"]) {
			const res = await request.get(`${file}`);
			expect(res.status(), file).toBe(200);
			expect(res.headers()["content-type"], file).toContain("text/plain");
			expect(res.headers()["x-robots-tag"], file).toBeUndefined();
			const urls = (await res.text()).match(new RegExp(`${SITE}[^\\s)]*`, "g")) ?? [];
			expect(urls.length, file).toBeGreaterThan(0);
			for (const url of urls)
				expect(url, file).toMatch(new RegExp(`^${SITE}(/(md|projects|about|dump|llms|sitemap)|[#.,:]|$)`));
		}
		const full = await (await request.get("/llms-full.txt")).text();
		for (const [, title] of PAGES.slice(1)) expect(full).toContain(`# ${title.replace(/ · Dawid Dao Xuan$/, "")}\n`);
	});

	for (const [path] of PAGES) {
		test(`${path || "/"}: the twin carries the page's headings and lead`, async ({ page, request }) => {
			const md = await (await request.get(`/md${path}`)).text();
			const flat = (text: string) => text.replace(/\s+/g, " ").replace(/[’]/g, "'").trim();
			const headings = md
				.split("\n")
				.filter((line) => /^#{1,3} /.test(line))
				.map((line) => flat(line.replace(/^#+ /, "")));
			await page.goto(path || "/");
			const main = page.locator("main");
			const pageHeadings = (await main.locator("h2").allTextContents()).map((text) => flat(text.replace(/#$/, "")));
			const bare = (text: string) => text.replace(/\s+/g, "");
			// The twin's h1 may say more (a role's twin adds "at Vercel", which the page prints under the title).
			expect(bare(md.split("\n")[0]), "h1").toContain(bare(`#${(await page.locator("h1").textContent()) ?? ""}`));
			for (const heading of pageHeadings) expect(headings, `page heading "${heading}" in the twin`).toContain(heading);
			for (const lead of await page.locator(".pagehead__lead, .article__lead").allTextContents()) {
				expect(flat(md)).toContain(flat(lead));
			}
		});
	}
});
