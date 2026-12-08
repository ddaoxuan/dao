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
			await expect(header.getByRole("heading", { level: 1 })).toContainText("Dao Xuan");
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


	test("the default hero is one screen tall; its dots follow beside the sections, then stay behind", async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto(ROUTE);
		const height = await page.locator("header.hero--v3").evaluate((el) => el.getBoundingClientRect().height);
		expect(height).toBeLessThanOrEqual(900 * 1.1);

		const accent = page.locator("#focus .focus__stick");
		await expect(page.locator("#focus [aria-hidden='true'] .focus__stick canvas")).toHaveCount(1);
		const scrollTo = (selector: string, at = 0.3) =>
			page.evaluate(
				([s, f]) => {
					const el = document.querySelector(s as string)!;
					window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - innerHeight * (f as number), behavior: "instant" });
				},
				[selector, at],
			);
		const overlaps = async (text: string) => {
			const a = (await accent.boundingBox())!;
			const t = (await page.locator(text).boundingBox())!;
			return a.x < t.x + t.width && t.x < a.x + a.width && a.y < t.y + t.height && t.y < a.y + a.height;
		};

		for (const [head, shape, text] of [
			["#agents-head", "graph", "#agents-head + .focus__lead"],
			["#commerce-head", "bag", "#commerce-head + .focus__lead"],
			["#seo-head", "search", "#seo-head + .focus__line"],
			["#aeo-head", "answer", "#aeo-head + .focus__line"],
			["#perf-head", "gauge", "#perf-head + .focus__line"],
		]) {
			await scrollTo(head, 0.45);
			await expect(accent).toHaveAttribute("data-shape", shape);
			await expect(accent).toBeInViewport();
			expect(await overlaps(text)).toBe(false);
		}

		// Past the last section it fades and scrolls away with it.
		await scrollTo("#projects-head", 0.2);
		await expect(accent).toHaveAttribute("data-shape", "none");
		await scrollTo("#projects .featured", 0);
		await expect(accent).not.toBeInViewport();
	});

	test("on wide screens the shape sits left of the text in every section", async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto(ROUTE);
		const accent = (await page.locator("#focus .focus__stick").boundingBox())!;
		for (const lead of ["#agents-head + .focus__lead", "#commerce-head + .focus__lead", "#seo-head + .focus__line", "#perf-head + .focus__line"]) {
			const text = (await page.locator(lead).boundingBox())!;
			expect(accent.x + accent.width).toBeLessThanOrEqual(text.x);
		}
	});

	test("?glyph=1..4 picks the agent glyph; anything else falls back to the default", async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 844 });
		for (const [query, glyph] of [["", "4"], ["?glyph=1", "1"], ["?glyph=2", "2"], ["?glyph=3", "3"], ["?glyph=9", "4"]]) {
			await page.goto(`${ROUTE}${query}`);
			const mark = page.locator(".focus__mark[data-shape='graph']");
			await mark.scrollIntoViewIfNeeded();
			await expect(mark).toHaveAttribute("data-glyph", glyph);
		}
	});

	test("the name in the hero is static: it does not move as the page scrolls", async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto(ROUTE);
		const lines = page.locator("header.hero--v3 .hero__line > span");
		await expect(lines).toHaveCount(2);
		for (const line of await lines.all()) expect(await line.evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
		const at = () => lines.evaluateAll((els) => els.map((el) => { const r = el.getBoundingClientRect(); return [r.left, r.top + scrollY]; }));
		const before = await at();
		await page.evaluate(() => window.scrollTo({ top: innerHeight * 0.6, behavior: "instant" }));
		await page.waitForTimeout(200);
		expect(await at()).toEqual(before);
	});

	test("on a phone the sections carry their own small shape, with nothing following", async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 844 });
		await page.goto(ROUTE);
		await expect(page.locator(".focus__rail")).toBeHidden();
		for (const [shape, head] of [
			["graph", "#agents-head"],
			["bag", "#commerce-head"],
			["search", "#seo-head"],
			["answer", "#aeo-head"],
			["gauge", "#perf-head"],
		]) {
			const mark = page.locator(`.focus__mark[data-shape='${shape}']`);
			await mark.scrollIntoViewIfNeeded();
			await expect(mark).toBeVisible();
			// Still and finished: the full shape, drawn once.
			await expect(mark).toHaveAttribute("data-drawn", shape);
			await expect(mark).toHaveAttribute("data-settled", "true");
			const m = (await mark.boundingBox())!;
			const h = (await page.locator(head).boundingBox())!;
			expect(m.y + m.height).toBeLessThanOrEqual(h.y + 1);
		}
	});

	test("the default hero with reduced motion: a still face, still shapes per section, nothing following", async ({ browser }) => {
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

		await expect(page.locator(".focus__rail")).toBeHidden();
		const marks = page.locator(".focus__mark");
		await marks.first().scrollIntoViewIfNeeded();
		await expect(marks.first()).toBeVisible();
		await page.waitForTimeout(400);
		const a = await marks.first().screenshot();
		await page.waitForTimeout(600);
		const b = await marks.first().screenshot();
		expect(a.equals(b)).toBe(true);
		await context.close();
	});
});
