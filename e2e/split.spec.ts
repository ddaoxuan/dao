import { expect, test } from "@playwright/test";

const PATH = "/prototypes/split";

test.describe("split variant", () => {
	test("renders one h1, the portrait, the screenshots and noindex metadata", async ({ page }) => {
		const response = await page.goto(PATH);
		expect(response?.status()).toBe(200);

		await expect(page).toHaveTitle("Dawid Daoxuan");
		await expect(page.locator("h1")).toHaveCount(1);
		await expect(page.locator("h1")).toHaveText("Dawid Daoxuan");
		await expect(page.locator("head meta[name='robots']")).toHaveAttribute("content", /noindex/);
		await expect(page.locator("head meta[name='description']")).toHaveAttribute(
			"content",
			/^Forward Deployed Engineer at Vercel/,
		);
		await expect(page.locator("head meta[property='og:image']")).toHaveAttribute("content", /\S/);

		const jsonLd = await page.locator('script[type="application/ld+json"]').allTextContents();
		expect(jsonLd.map((text) => JSON.parse(text)["@type"])).toContain("Person");

		for (const img of await page.locator(".sp-id__portrait img, .sp-frame img").all()) {
			await img.scrollIntoViewIfNeeded();
			await expect
				.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth))
				.toBeGreaterThan(0);
		}
	});

	test("the section index is plain anchors and tracks the section in view", async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto(PATH);

		const index = page.getByRole("navigation", { name: "Sections" });
		const links = index.getByRole("link");
		await expect(links).toHaveCount(6);
		for (const link of await links.all()) {
			const href = await link.getAttribute("href");
			expect(href).toMatch(/^#/);
			await expect(page.locator(href!)).toHaveCount(1);
		}

		await page.locator("#writing").scrollIntoViewIfNeeded();
		await page.evaluate(() =>
			window.scrollTo({ top: document.getElementById("writing")!.offsetTop, behavior: "instant" }),
		);
		await expect(index.getByRole("link", { name: /Writing/ })).toHaveAttribute(
			"aria-current",
			"location",
		);
	});

	test("social links open safely", async ({ page }) => {
		await page.goto(PATH);
		for (const name of ["X", "LinkedIn", "GitHub"]) {
			const link = page.locator(".sp-id").getByRole("link", { name, exact: true });
			await expect(link).toHaveAttribute("href", /^https:\/\/go\.daoxuan\.dev\//);
			await expect(link).toHaveAttribute("rel", /noopener/);
		}
	});

	test("offers no services and reads as no job hunt", async ({ page }) => {
		await page.goto(PATH);
		const forbidden =
			/work with me|hire me|available for|for hire|book a call|pricing|services|open to work|freelance|consulting/i;
		await expect(page.locator("body")).not.toContainText(forbidden);
	});
});

test("does not scroll sideways at 375px with classic scrollbars", async ({
	playwright,
	browserName,
	baseURL,
}) => {
	const browser = await playwright[browserName].launch({ ignoreDefaultArgs: ["--hide-scrollbars"] });
	try {
		const page = await browser.newPage({ baseURL, viewport: { width: 375, height: 700 } });
		await page.goto(PATH);
		const layout = await page.evaluate(() => {
			const root = document.documentElement;
			window.scrollTo(500, 0);
			return { clientWidth: root.clientWidth, scrollWidth: root.scrollWidth, scrollX: window.scrollX };
		});
		expect(layout.scrollWidth).toBeLessThanOrEqual(layout.clientWidth);
		expect(layout.scrollX).toBe(0);
	} finally {
		await browser.close();
	}
});
