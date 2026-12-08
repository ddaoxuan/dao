import { expect, test } from "@playwright/test";

const ROUTE = "/prototypes/showcase";
const FRAMES = ["1", "2", "3", "4", "5", "6"];
const PAGES = ["", "/projects", "/projects/vercel", "/about", "/dump", "/dump/what-a-software-factory-is"];

test.describe("frame systems", () => {
	for (const frame of FRAMES) {
		test(`frame ${frame} renders on every page with no errors or sideways scroll`, async ({ page }) => {
			const errors: string[] = [];
			page.on("pageerror", (error) => errors.push(error.message));
			for (const path of PAGES) {
				await page.setViewportSize({ width: 1440, height: 900 });
				await page.goto(`${ROUTE}${path}?frame=${frame}`);
				await expect(page.locator(".sc")).toHaveAttribute("data-frame", frame);
				await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
				await expect(
					page.getByRole("navigation", { name: "Site" }).getByRole("link", { name: "Projects", exact: true }),
				).toHaveAttribute("href", new RegExp(`frame=${frame}`));

				await page.setViewportSize({ width: 375, height: 760 });
				await page.goto(`${ROUTE}${path}?frame=${frame}`);
				const widths = await page.evaluate(() => ({
					scroll: document.documentElement.scrollWidth,
					client: document.documentElement.clientWidth,
				}));
				expect(widths.scroll, `${path || "/"} at 375px`).toBeLessThanOrEqual(widths.client);
			}
			expect(errors).toEqual([]);
		});
	}

	for (const frame of ["", ...FRAMES]) {
		test(`the dump note's On this page box stays in view while reading${frame ? ` (frame ${frame})` : ""}`, async ({ page }) => {
			await page.setViewportSize({ width: 1440, height: 900 });
			await page.goto(`${ROUTE}/dump/what-a-software-factory-is${frame ? `?frame=${frame}` : ""}`);
			const toc = page.getByRole("navigation", { name: "On this page" });
			await expect(toc).toBeVisible();
			await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight / 2, behavior: "instant" }));
			await expect(toc).toBeInViewport();
			const top = await toc.evaluate((el) => el.getBoundingClientRect().top);
			expect(top).toBeGreaterThanOrEqual(0);
			expect(top).toBeLessThan(120);
		});
	}

	test("frames combine with heroes, pillars and palettes, and links keep all of them", async ({ page }) => {
		await page.goto(`${ROUTE}?frame=6&hero=4&pillars=2&palette=sand`);
		await expect(page.locator(".sc")).toHaveAttribute("data-frame", "6");
		await expect(page.locator(".sc")).toHaveAttribute("data-theme", "sand");
		await expect(page.locator(".palettes a").filter({ hasText: "moss" })).toHaveAttribute(
			"href",
			/palette=moss.*pillars=2.*hero=4.*frame=6/,
		);
	});
});
