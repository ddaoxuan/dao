import { type Page, expect, test } from "@playwright/test";

import { ROUTES } from "./routes";

const SITE = "https://www.daoxuan.dev";

const meta = (page: Page, attr: "name" | "property", key: string) =>
	page.locator(`head meta[${attr}="${key}"]`).first().getAttribute("content");

function pngSize(body: Buffer): { width: number; height: number } {
	expect(body.subarray(1, 4).toString("ascii")).toBe("PNG");
	return { width: body.readUInt32BE(16), height: body.readUInt32BE(20) };
}

test("every page carries its SEO and preview tags", async ({ page }) => {
	for (const path of ROUTES) {
		const at = path || "/";
		await page.goto(at);
		const url = `${SITE}${path}`;
		await expect(page.locator('head link[rel="canonical"]'), at).toHaveAttribute("href", url);
		await expect(page.locator('head link[rel="alternate"][type="text/markdown"]'), at).toHaveAttribute(
			"href",
			`${SITE}/md${path}`,
		);
		await expect(page.locator('head meta[name="robots"]'), at).toHaveAttribute(
			"content",
			"index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1",
		);

		const description = await meta(page, "name", "description");
		const ogTitle = await meta(page, "property", "og:title");
		expect((await page.title()).trim(), `${at}: title`).not.toBe("");
		expect(description?.trim(), `${at}: meta description`).toBeTruthy();
		expect(ogTitle?.trim(), `${at}: og:title`).toBeTruthy();
		expect(await meta(page, "property", "og:description"), `${at}: og:description`).toBe(description);
		expect(await meta(page, "name", "twitter:title"), `${at}: twitter:title`).toBe(ogTitle);
		expect((await meta(page, "property", "og:image:alt"))?.trim(), `${at}: og:image:alt`).toBeTruthy();

		const image = await meta(page, "property", "og:image");
		expect(await meta(page, "property", "og:url"), `${at}: og:url`).toBe(url);
		expect(image?.startsWith(`${SITE}${path}/opengraph-image`), `${at}: og:image ${image}`).toBe(true);
		expect(await meta(page, "name", "twitter:card"), `${at}: twitter:card`).toBe("summary");
		expect(await meta(page, "name", "twitter:image"), `${at}: twitter:image`).toBe(image);

		const scripts = await page.locator('script[type="application/ld+json"]').allTextContents();
		expect(scripts, `${at}: ld+json scripts`).toHaveLength(1);
		const graph = JSON.parse(scripts[0])["@graph"] as { "@type": string }[];
		expect(
			graph.slice(0, 2).map((node) => node["@type"]),
			`${at}: @graph`,
		).toEqual(["WebSite", "Person"]);
	}
});

test("every page's card is a 1200x1200 PNG", async ({ page, request }) => {
	for (const path of ROUTES) {
		await page.goto(path || "/");
		const image = new URL((await meta(page, "property", "og:image")) ?? "");
		const res = await request.get(`${image.pathname}${image.search}`);
		expect(res.status(), path || "/").toBe(200);
		expect(res.headers()["content-type"], path || "/").toBe("image/png");
		expect(pngSize(await res.body()), path || "/").toEqual({ width: 1200, height: 1200 });
	}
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
		expect(urls.sort()).toEqual(ROUTES.map((path) => `${SITE}${path}`).sort());
	});
});

test("llms.txt and llms-full.txt are plain text and list root URLs", async ({ request }) => {
	for (const file of ["/llms.txt", "/llms-full.txt"]) {
		const res = await request.get(file);
		expect(res.status(), file).toBe(200);
		expect(res.headers()["content-type"], file).toContain("text/plain");
		const urls = (await res.text()).match(new RegExp(`${SITE}[^\\s)]*`, "g")) ?? [];
		expect(urls.length, file).toBeGreaterThan(0);
		for (const url of urls)
			expect(url, file).toMatch(new RegExp(`^${SITE}(/(md|projects|about|dump|llms|sitemap)|[#.,:]|$)`));
	}
});
