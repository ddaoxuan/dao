import { expect, test } from "@playwright/test";

const ROUTE = "/prototypes/showcase";
const PAGES = [
	...["vercel", "virgin-experience-days", "earlier"].map((slug) => `${ROUTE}/work/${slug}`),
	...["smakiazjisiemianowice", "enterprise-commerce", "land-visualizer", "places-visited"].map(
		(slug) => `${ROUTE}/projects/${slug}`,
	),
];

test.describe("showcase case studies", () => {
	for (const path of PAGES) {
		test(`${path} renders one h1 and fits a 375px screen`, async ({ page }) => {
			await page.setViewportSize({ width: 375, height: 812 });
			const response = await page.goto(path);
			expect(response?.ok()).toBe(true);

			await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);

			const overflow = await page.evaluate(
				() => document.documentElement.scrollWidth - document.documentElement.clientWidth,
			);
			expect(overflow).toBeLessThanOrEqual(0);
		});
	}

	test("the Mobile tab shows the phone screenshot", async ({ page }) => {
		await page.goto(`${ROUTE}/projects/smakiazjisiemianowice`);

		const tabs = page.getByRole("tablist", { name: "Screenshot size" });
		await expect(tabs.getByRole("tab", { name: "Desktop" })).toHaveAttribute("aria-selected", "true");

		await tabs.getByRole("tab", { name: "Mobile" }).click();

		const panel = page.getByRole("tabpanel");
		await expect(panel).toBeVisible();
		await expect(panel.getByRole("img", { name: /on a phone/ })).toBeVisible();
	});
});
