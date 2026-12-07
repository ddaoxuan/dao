import { expect, test } from "@playwright/test";

const PATH = "/prototypes/canvas";

test.describe("canvas prototype", () => {
	test("renders the desk with one h1, metadata and a Person", async ({ page }) => {
		const errors: string[] = [];
		page.on("pageerror", (error) => errors.push(error.message));
		page.on("console", (message) => {
			// Analytics and Speed Insights 404 outside a Vercel deployment; that is expected.
			const fromVercel =
				message.text().includes("/_vercel/") || message.location().url.includes("/_vercel/");
			if (message.type() === "error" && !fromVercel) {
				errors.push(message.text());
			}
		});

		const response = await page.goto(PATH, { waitUntil: "networkidle" });
		expect(response?.status()).toBe(200);

		await expect(page.locator("h1")).toHaveCount(1);
		await expect(page.locator("h1")).toHaveText("Dawid Daoxuan");
		await expect(page).toHaveTitle("Dawid Daoxuan");
		await expect(page.locator('head meta[name="robots"]')).toHaveAttribute("content", /noindex/);
		await expect(page.locator('head meta[name="description"]')).toHaveAttribute(
			"content",
			/^Forward Deployed Engineer at Vercel/,
		);
		await expect(page.locator('head meta[property="og:image"]')).toHaveAttribute("content", /\S/);

		const ld = JSON.parse(
			(await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}",
		);
		expect(ld["@type"]).toBe("Person");
		expect(ld.name).toBe("Dawid Daoxuan");

		for (const name of ["X", "LinkedIn", "GitHub"]) {
			await expect(page.locator(".cv-links").getByRole("link", { name, exact: true })).toHaveAttribute(
				"href",
				/^https:\/\/go\.daoxuan\.dev\//,
			);
		}

		// Every screenshot and the portrait actually load.
		for (const img of await page.locator(".cv-board img").all()) {
			expect(await img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
		}
		expect(errors).toEqual([]);
	});

	test("a card can be dragged and nudged with the keyboard, then tidied", async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto(PATH);
		const card = page.locator(".cv-card", { has: page.locator(".cv-slip", { hasText: "Work" }) });
		const before = (await card.boundingBox())!;

		await page.mouse.move(before.x + 40, before.y + 30);
		await page.mouse.down();
		await page.mouse.move(before.x + 140, before.y + 10, { steps: 8 });
		await page.mouse.up();
		const dragged = (await card.boundingBox())!;
		expect(dragged.x - before.x).toBeGreaterThan(80);
		// The drag must not have followed the card's link.
		await expect(page).toHaveURL(new RegExp(`${PATH}$`));

		await card.locator("[data-handle]").focus();
		await page.keyboard.press("ArrowDown");
		const nudged = (await card.boundingBox())!;
		expect(nudged.y - dragged.y).toBeGreaterThan(5);

		await page.getByRole("button", { name: "Tidy the desk" }).click();
		const tidied = (await card.boundingBox())!;
		expect(Math.abs(tidied.x - before.x)).toBeLessThan(2);
	});

	test("a plain click on a print still follows its link", async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto(PATH);
		await page.locator(".cv-card .cv-print", { hasText: "Setup" }).click();
		await expect(page).toHaveURL(/#setup$/);
	});

	test("the list repeats the desk in order", async ({ page }) => {
		await page.goto(PATH);
		const heads = await page.locator(".cv-list h2").allTextContents();
		expect(heads).toEqual(["Work", "Open source", "Projects", "Writing", "Setup", "About"]);
		await expect(page.locator(".cv-row--post")).toHaveCount(3);
		await expect(page.locator("#open-source")).toContainText("708 stars");
	});

	test("offers no services and does not read as job hunting", async ({ page }) => {
		await page.goto(PATH);
		const forbidden =
			/work with me|hire me|available for|for hire|book a call|pricing|services|open to work|freelance|consulting|get in touch/i;
		await expect(page.locator("body")).not.toContainText(forbidden);
		await expect(page.locator("body")).not.toContainText("TODO");
	});
});

test("no sideways scroll at 375px with classic scrollbars", async ({ playwright, browserName, baseURL }) => {
	// Headless Chromium hides scrollbars by default, which hides 100vw overflow.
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
