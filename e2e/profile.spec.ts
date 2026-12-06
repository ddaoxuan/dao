import { expect, test, type Page } from "@playwright/test";

const BASE = "/prototypes/profile";
const SITE_URL = "https://www.daoxuan.dev";

const PAGES = [
	{ path: BASE, types: ["WebSite", "Person", "FAQPage"] },
	{ path: `${BASE}/about`, types: ["ProfilePage", "BreadcrumbList"] },
	{ path: `${BASE}/blog`, types: ["Blog", "BreadcrumbList"] },
	{
		path: `${BASE}/blog/core-web-vitals-commerce-pdp`,
		types: ["BlogPosting", "BreadcrumbList"],
	},
	{
		path: `${BASE}/blog/isr-and-ppr-for-large-catalogs`,
		types: ["BlogPosting", "BreadcrumbList"],
	},
	{
		path: `${BASE}/blog/moving-a-storefront-to-vercel`,
		types: ["BlogPosting", "BreadcrumbList"],
	},
];

async function jsonLdTypes(page: Page): Promise<string[]> {
	const blocks = await page
		.locator('script[type="application/ld+json"]')
		.allTextContents();
	// JSON.parse throws on invalid JSON-LD, failing the test.
	return blocks.map((text) => JSON.parse(text)["@type"]);
}

for (const { path, types } of PAGES) {
	test.describe(path, () => {
		test("renders with exactly one h1 and full discovery metadata", async ({ page }) => {
			const response = await page.goto(path);
			expect(response?.status()).toBe(200);

			await expect(page.locator("h1")).toHaveCount(1);
			await expect(page.locator("h1")).toBeVisible();

			const head = (selector: string) => page.locator(`head ${selector}`);
			await expect(head('link[rel="canonical"]')).toHaveAttribute(
				"href",
				`${SITE_URL}${path}`,
			);
			await expect(head('meta[name="description"]')).toHaveAttribute("content", /\S/);
			await expect(head('meta[property="og:url"]')).toHaveAttribute(
				"content",
				`${SITE_URL}${path}`,
			);
			await expect(head('meta[property="og:image"]')).toHaveAttribute(
				"content",
				/opengraph-image/,
			);
			await expect(head('meta[name="twitter:card"]')).toHaveAttribute(
				"content",
				"summary_large_image",
			);
		});

		test("ships parseable JSON-LD with the expected types", async ({ page }) => {
			await page.goto(path);
			expect(await jsonLdTypes(page)).toEqual(expect.arrayContaining(types));
		});
	});
}

test("home leads with expertise and has no sales or hiring language", async ({ page }) => {
	await page.goto(BASE);

	await expect(page.locator("h1")).toContainText("Next.js commerce storefronts fast");
	await expect(page.getByRole("link", { name: "Read the writing" })).toHaveAttribute(
		"href",
		`${BASE}/blog`,
	);
	await expect(page.getByRole("link", { name: "About me" })).toHaveAttribute(
		"href",
		`${BASE}/about`,
	);
});

test("no page offers services or reads as job hunting", async ({ page }) => {
	const forbidden =
		/work with me|hire me|available for|for hire|book a call|pricing|services|open to work/i;
	for (const { path } of PAGES) {
		await page.goto(path);
		await expect(page.locator("body"), path).not.toContainText(forbidden);
		const jsonLd = await page.locator('script[type="application/ld+json"]').allTextContents();
		expect(jsonLd.join(" "), path).not.toMatch(/ProfessionalService|"Offer"/);
	}
});

test("unknown copy is rendered as a visible placeholder", async ({ page }) => {
	await page.goto(BASE);

	const placeholders = page.locator("[data-todo]");
	expect(await placeholders.count()).toBeGreaterThan(0);
	for (const text of await placeholders.allTextContents()) {
		expect(text).toMatch(/^TODO/);
	}
});

test("OG images render as PNG", async ({ request }) => {
	for (const path of [BASE, `${BASE}/about`, `${BASE}/blog`, `${BASE}/blog/core-web-vitals-commerce-pdp`]) {
		const response = await request.get(`${path}/opengraph-image`);
		expect(response.status()).toBe(200);
		expect(response.headers()["content-type"]).toBe("image/png");
	}
});

test("llms.txt returns a plain-text summary", async ({ request }) => {
	const response = await request.get(`${BASE}/llms.txt`);

	expect(response.status()).toBe(200);
	expect(response.headers()["content-type"]).toMatch(/^text\/plain/);
	const body = await response.text();
	expect(body).toMatch(/^# Dawid Daoxuan/);
	expect(body).toContain("Forward Deployed Engineer at Vercel");
	expect(body).toContain(`${SITE_URL}${BASE}/about`);
	expect(body).not.toMatch(/hire|services|pricing/i);
});

test("unknown post slugs 404", async ({ page }) => {
	const response = await page.goto(`${BASE}/blog/does-not-exist`);
	expect(response?.status()).toBe(404);
});

test.describe("narrow screen with classic scrollbars", () => {
	// Headless Chromium hides scrollbars, which hides overflow caused by
	// 100vw-sized content; launch without that flag, as e2e/home.spec.ts does.
	test("no page scrolls sideways at 375px", async ({ playwright, browserName, baseURL }) => {
		const browser = await playwright[browserName].launch({
			ignoreDefaultArgs: ["--hide-scrollbars"],
		});

		try {
			const page = await browser.newPage({ baseURL, viewport: { width: 375, height: 700 } });

			for (const { path } of PAGES) {
				await page.goto(path);
				const layout = await page.evaluate(() => {
					const root = document.documentElement;
					window.scrollTo(500, 0);
					return {
						clientWidth: root.clientWidth,
						scrollWidth: root.scrollWidth,
						scrollX: window.scrollX,
					};
				});

				expect(layout.scrollWidth, path).toBeLessThanOrEqual(layout.clientWidth);
				expect(layout.scrollX, path).toBe(0);
			}
		} finally {
			await browser.close();
		}
	});
});
