import { expect, test } from "@playwright/test";

const ROUTE = "/prototypes/showcase";
// "" is the bare URL, which gets hero 3; "0" is the earlier portrait hero.
const HEROES = ["", "0", "1", "2", "3", "4", "5"];
const label = (hero: string) => (hero === "" ? "default" : hero === "0" ? "current (0)" : hero);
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
		await page.goto(`${ROUTE}?hero=0`);
		await expect(page.locator(".palettes a").filter({ hasText: "sand" })).toHaveAttribute("href", /hero=0/);
		// The default (3) is not spelled out.
		await page.goto(ROUTE);
		await expect(page.locator(".palettes a").filter({ hasText: "sand" })).not.toHaveAttribute("href", /hero=/);
	});

	test("the bare URL renders hero 3: the dot canvas, hidden from assistive tech", async ({ page }) => {
		await page.goto(ROUTE);
		const canvas = page.locator("header.hero--v3 .hero3__art[aria-hidden='true'] canvas");
		await expect(canvas).toHaveCount(1);
		await expect(page.locator(".hero__portrait")).toHaveCount(0);
		// Something is drawn: the stippled face.
		await expect
			.poll(() =>
				canvas.evaluate((el: HTMLCanvasElement) => {
					const data = el.getContext("2d")!.getImageData(0, 0, el.width, el.height).data;
					let lit = 0;
					for (let i = 3; i < data.length; i += 4) if (data[i] > 0) lit++;
					return lit;
				}),
			)
			.toBeGreaterThan(1000);
	});

	test("hero=0 is the earlier portrait hero", async ({ page }) => {
		await page.goto(`${ROUTE}?hero=0`);
		await expect(page.locator(".hero__portrait")).toHaveCount(1);
		await expect(page.locator("header.hero canvas")).toHaveCount(0);
	});

	test("the default hero pins while the shapes play, then hands over to the page", async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto(ROUTE);
		const header = page.locator("header.hero--v3");
		const height = await header.evaluate((el) => el.getBoundingClientRect().height);
		expect(height).toBeGreaterThan(900 * 2.5);
		// Halfway through, the name is still on screen and the bag is the active stage.
		await page.evaluate(() => window.scrollTo(0, (document.querySelector("header.hero")!.clientHeight - innerHeight) * 0.5));
		await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
		await expect(page.locator(".hero3__ticks li[data-active]")).toHaveText("commerce");
		await page.evaluate(() => window.scrollTo(0, (document.querySelector("header.hero")!.clientHeight - innerHeight) * 0.95));
		await expect(page.locator(".hero3__ticks li[data-active]")).toHaveText("agents");
		// Past the track, the pillars follow.
		await page.locator("#main").scrollIntoViewIfNeeded();
		await expect(page.getByRole("heading", { level: 1 })).not.toBeInViewport();
	});

	test("the default hero with reduced motion: no pinning, a still face from the first frame", async ({ browser }) => {
		const context = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
		const page = await context.newPage();
		await page.goto(ROUTE);
		const header = page.locator("header.hero--v3");
		expect(await header.evaluate((el) => el.getBoundingClientRect().height)).toBeLessThanOrEqual(900 + 1);
		await page.waitForTimeout(1000);
		const first = await header.screenshot();
		await page.mouse.move(1100, 400);
		await page.mouse.move(1150, 450, { steps: 5 });
		await page.waitForTimeout(600);
		const second = await header.screenshot();
		expect(first.equals(second)).toBe(true);
		await context.close();
	});
});
