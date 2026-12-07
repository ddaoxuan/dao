import { expect, test } from "@playwright/test";

const BASE = "/prototypes/showcase";
const SLUGS = [
	"what-a-software-factory-is",
	"fixing-core-web-vitals-on-product-pages",
	"caching-a-large-catalogue-with-isr",
	"moving-a-storefront-to-vercel",
];
const ROUTES = ["/blog", ...SLUGS.map((slug) => `/blog/${slug}`), "/uses"];

test.describe("showcase writing and uses", () => {
	for (const route of ROUTES) {
		test(`${route} has exactly one h1 and no page errors`, async ({ page }) => {
			const errors: string[] = [];
			page.on("pageerror", (error) => errors.push(error.message));
			const response = await page.goto(BASE + route);
			expect(response?.status()).toBe(200);
			await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
			expect(errors).toEqual([]);
		});
	}

	test("/blog marks every post as a sample and links to each one", async ({ page }) => {
		await page.goto(`${BASE}/blog`);
		await expect(page.locator(".post-sample")).toHaveCount(SLUGS.length);
		for (const slug of SLUGS) {
			await expect(page.locator(`main a[href="${BASE}/blog/${slug}"]`).first()).toBeVisible();
		}
		const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').first().textContent()) ?? "{}");
		expect(ld["@type"]).toBe("Blog");
		expect(ld.blogPost).toHaveLength(SLUGS.length);
	});

	test("a post shows reading time, newer and older links, and heading anchors", async ({ page }) => {
		await page.goto(`${BASE}/blog/${SLUGS[1]}`);
		await expect(page.locator("header").getByText(/\d+ min read/)).toBeVisible();
		const pager = page.getByRole("navigation", { name: "More writing" });
		await expect(pager.getByRole("link", { name: /Newer post/ })).toHaveAttribute("href", `${BASE}/blog/${SLUGS[0]}`);
		await expect(pager.getByRole("link", { name: /Older post/ })).toHaveAttribute("href", `${BASE}/blog/${SLUGS[2]}`);
		await expect(pager.getByRole("link", { name: "All writing" })).toHaveAttribute("href", `${BASE}/blog`);

		const anchor = page.getByRole("link", { name: /^Link to this section/ }).first();
		await expect(anchor).toHaveAttribute("href", /^#.+/);
		await anchor.focus();
		await expect(anchor).toBeFocused();
		await expect(page.getByRole("navigation", { name: "On this page" })).toBeVisible();

		const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').first().textContent()) ?? "{}");
		expect(ld["@type"]).toBe("BlogPosting");
		await expect(page.locator('head meta[property="og:type"]')).toHaveAttribute("content", "article");
	});

	test("the newest post has no newer link and the oldest no older link", async ({ page }) => {
		await page.goto(`${BASE}/blog/${SLUGS[0]}`);
		const pager = page.getByRole("navigation", { name: "More writing" });
		await expect(pager.getByRole("link", { name: /Newer post/ })).toHaveCount(0);
		await expect(pager.getByRole("link", { name: /Older post/ })).toHaveCount(1);

		await page.goto(`${BASE}/blog/${SLUGS[SLUGS.length - 1]}`);
		await expect(page.getByRole("navigation", { name: "More writing" }).getByRole("link", { name: /Older post/ })).toHaveCount(0);
	});

	test("Copy on a code block copies the code and shows a toast", async ({ page, context }) => {
		await context.grantPermissions(["clipboard-read", "clipboard-write"]);
		await page.goto(`${BASE}/blog/${SLUGS[2]}`);
		await page.getByRole("button", { name: /^Copy the code/ }).first().click();
		await expect(page.getByText("Code copied")).toBeVisible();
		const copied = await page.evaluate(() => navigator.clipboard.readText());
		expect(copied).toContain("revalidateTag");
	});

	test("/uses switches to the Editor tab and shows Neovim", async ({ page }) => {
		await page.goto(`${BASE}/uses`);
		await expect(page.getByRole("tab", { name: "Hardware" })).toHaveAttribute("aria-selected", "true");
		await expect(page.locator('[data-slot="desk-1"]')).toHaveAttribute("data-alt", /.+/);
		await page.getByRole("tab", { name: "Editor" }).click();
		await expect(page.getByRole("heading", { level: 3, name: "Neovim" })).toBeVisible();
		await expect(page.getByRole("link", { name: "ddaoxuan/nvim" })).toHaveAttribute("href", "https://github.com/ddaoxuan/nvim");
	});

	test.describe("at 375px", () => {
		test.use({ viewport: { width: 375, height: 812 } });
		for (const route of ROUTES) {
			test(`${route} does not scroll sideways`, async ({ page }) => {
				await page.goto(BASE + route);
				const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
				expect(overflow).toBeLessThanOrEqual(0);
			});
		}
	});
});
