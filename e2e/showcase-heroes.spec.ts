import { expect, test } from "@playwright/test";

const ROUTE = "/prototypes/showcase";
const HEROES = ["", "1", "2", "3", "4", "5"];
const label = (hero: string) => hero || "current";
const url = (hero: string) => `${ROUTE}${hero ? `?hero=${hero}` : ""}`;

test.describe("hero variants", () => {
	for (const hero of HEROES) {
		test(`hero ${label(hero)}: the text is server-rendered, before any canvas`, async ({ browser }) => {
			const context = await browser.newContext({ javaScriptEnabled: false });
			const page = await context.newPage();
			await page.goto(url(hero));
			const header = page.locator("header.hero");
			await expect(header.getByRole("heading", { level: 1 })).toContainText("Daoxuan");
			await expect(header.getByText("AI agents, software factories, Next.js e-commerce.")).toBeVisible();
			await expect(header.getByText("Forward Deployed Engineer at Vercel, based in London.")).toBeVisible();
			await expect(header.getByRole("link", { name: "GitHub", exact: true })).toBeVisible();
			await context.close();
		});

		test(`hero ${label(hero)}: decorative layers are hidden from assistive tech, no errors, no overflow`, async ({ page }) => {
			const errors: string[] = [];
			page.on("pageerror", (error) => errors.push(error.message));
			await page.goto(url(hero));
			await page.waitForTimeout(800);
			for (const canvas of await page.locator("header.hero canvas").all()) {
				const hidden = await canvas.evaluate((el) => el.closest("[aria-hidden='true']") !== null);
				expect(hidden).toBe(true);
			}
			await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
			expect(errors).toEqual([]);

			await page.setViewportSize({ width: 375, height: 760 });
			await page.goto(url(hero));
			await page.waitForTimeout(500);
			const widths = await page.evaluate(() => ({
				scroll: document.documentElement.scrollWidth,
				client: document.documentElement.clientWidth,
			}));
			expect(widths.scroll).toBeLessThanOrEqual(widths.client);
		});

		test(`hero ${label(hero)}: reduced motion draws one static frame`, async ({ browser }) => {
			const context = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
			const page = await context.newPage();
			await page.goto(url(hero));
			await page.mouse.move(5, 5);
			await page.waitForTimeout(1200);
			const header = page.locator("header.hero");
			const first = await header.screenshot();
			await page.waitForTimeout(700);
			const second = await header.screenshot();
			expect(first.equals(second)).toBe(true);
			await context.close();
		});
	}

	test("the palette switcher keeps the hero variant", async ({ page }) => {
		await page.goto(`${ROUTE}?hero=2`);
		await expect(page.locator(".palettes a").filter({ hasText: "sand" })).toHaveAttribute("href", /hero=2/);
	});
});
