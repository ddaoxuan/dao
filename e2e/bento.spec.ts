import { expect, test } from "@playwright/test";

const PATH = "/prototypes/bento";

test.describe("bento prototype", () => {
	test("renders one h1, the portrait and every screenshot", async ({ page }) => {
		const response = await page.goto(PATH);
		expect(response?.status()).toBe(200);

		await expect(page.locator("h1")).toHaveCount(1);
		await expect(page.locator("h1")).toHaveText("Dawid Daoxuan");
		await expect(page.getByText("Forward Deployed Engineer at Vercel")).toBeVisible();

		const images = page.locator("main img");
		await expect(images).toHaveCount(4);
		for (const img of await images.all()) {
			await img.scrollIntoViewIfNeeded();
			await expect
				.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth))
				.toBeGreaterThan(0);
		}

		await expect(page.locator(".post")).toHaveCount(3);
	});

	test("ships noindex, OG and a parseable Person JSON-LD", async ({ page }) => {
		await page.goto(PATH);
		await expect(page).toHaveTitle(/Dawid Daoxuan/);
		await expect(page.locator('head meta[name="robots"]')).toHaveAttribute("content", /noindex/);
		await expect(page.locator('head meta[name="description"]')).toHaveAttribute("content", /\S/);
		await expect(page.locator('head meta[property="og:title"]')).toHaveAttribute("content", /\S/);
		await expect(page.locator('head meta[property="og:image"]').first()).toHaveAttribute(
			"content",
			/opengraph-image/,
		);

		const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
		const types = blocks.map((text) => JSON.parse(text)["@type"]);
		expect(types).toContain("Person");
	});

	test("social links open safely at their go.daoxuan.dev addresses", async ({ page }) => {
		await page.goto(PATH);
		for (const name of ["X", "LinkedIn", "GitHub"]) {
			const link = page.locator(".links").getByRole("link", { name, exact: true });
			await expect(link).toHaveAttribute("href", /^https:\/\/go\.daoxuan\.dev\//);
			await expect(link).toHaveAttribute("rel", /noopener/);
		}
	});

	test("has no horizontal overflow at 375px", async ({ page }) => {
		await page.setViewportSize({ width: 375, height: 812 });
		await page.goto(PATH);
		const overflow = await page.evaluate(
			() => document.documentElement.scrollWidth - document.documentElement.clientWidth,
		);
		expect(overflow).toBeLessThanOrEqual(0);
	});

	test("the mode switch flips between light and dark and remembers it", async ({ page }) => {
		await page.emulateMedia({ colorScheme: "light" });
		await page.goto(PATH);
		const paper = () =>
			page.evaluate(() => getComputedStyle(document.querySelector(".bn")!).backgroundColor);
		const light = await paper();

		await page.getByRole("button", { name: /light and dark/ }).click();
		await expect(page.locator("html")).toHaveAttribute("data-mode", "dark");
		expect(await paper()).not.toBe(light);

		await page.reload();
		await expect(page.locator("html")).toHaveAttribute("data-mode", "dark");
	});

	test("never offers services or reads as job hunting", async ({ page }) => {
		await page.goto(PATH);
		const banned =
			/hire me|for hire|work with me|available for|open to work|book a call|pricing|services|freelanc|consult(ing|ancy)|looking for (a )?(new )?(role|job|opportunit)/i;
		await expect(page.locator("body")).not.toContainText(banned);
		const jsonLd = await page.locator('script[type="application/ld+json"]').allTextContents();
		expect(jsonLd.join(" ")).not.toMatch(/ProfessionalService|"Offer"/);
	});
});
