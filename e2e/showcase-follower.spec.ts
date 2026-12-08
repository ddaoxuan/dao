import { expect, type Page, test } from "@playwright/test";

/*
 * The follower beside the home sections must only ever show a finished shape: the shape of the
 * section beside it, or nothing. Never the face, never a half-way morph. data-drawn on the box is
 * what is on its canvas; data-settled is "true" once that shape is fully faded in and is the one wanted.
 */

const ROUTE = "/prototypes/showcase";
const SECTIONS = [
	["#agents-head", "graph"],
	["#commerce-head", "bag"],
	["#web-head", "search"],
	["#seo-head", "search"],
	["#aeo-head", "answer"],
	["#perf-head", "gauge"],
] as const;
const ALLOWED = new Set(["none", "graph", "bag", "search", "answer", "gauge"]);

/** Records what the follower drew on every frame, from before the page's own scripts run. */
async function recordFrames(page: Page) {
	await page.addInitScript(() => {
		const w = window as unknown as { __drawn: string[] };
		w.__drawn = [];
		const tick = () => {
			const box = document.querySelector<HTMLElement>(".focus__stick");
			if (box?.dataset.drawn) {
				const r = box.getBoundingClientRect();
				const seen = r.bottom > 0 && r.top < innerHeight ? 1 : 0;
				w.__drawn.push(`${box.dataset.drawn}@${box.dataset.alpha ?? "0"}@${seen}`);
			}
			requestAnimationFrame(tick);
		};
		requestAnimationFrame(tick);
	});
}
type Sample = { drawn: string; alpha: number; seen: boolean };
const samples = async (page: Page): Promise<Sample[]> =>
	(await page.evaluate(() => (window as unknown as { __drawn: string[] }).__drawn)).map((s) => {
		const [drawn, alpha, seen] = s.split("@");
		return { drawn, alpha: Number(alpha), seen: seen === "1" };
	});
const drawnSoFar = async (page: Page) => (await samples(page)).map((s) => s.drawn);
const distinct = (seq: string[]) => seq.filter((v, i) => i === 0 || seq[i - 1] !== v);

/**
 * Every change of shape on screen happens unseen: the old one fades out, the new one starts from
 * nothing. Off screen it may swap at once, since nobody sees it. Returns the number of swaps seen.
 */
async function expectUnseenSwaps(page: Page) {
	const seq = await samples(page);
	let swaps = 0;
	for (let i = 0; i < seq.length; i++) {
		expect(ALLOWED.has(seq[i].drawn)).toBe(true);
		if (i === 0 || seq[i].drawn === seq[i - 1].drawn || !seq[i].seen || !seq[i - 1].seen) continue;
		swaps++;
		expect(seq[i - 1].alpha).toBeLessThanOrEqual(0.25);
		expect(seq[i].alpha).toBeLessThanOrEqual(0.25);
	}
	return swaps;
}

/** Waits for wheel scrolling to come to rest. */
const settleScroll = (page: Page) =>
	page.waitForFunction(
		() =>
			new Promise<boolean>((resolve) => {
				const y = scrollY;
				setTimeout(() => resolve(scrollY === y), 250);
			}),
	);

/** Puts a heading at the middle of the screen, beside the follower. */
const centre = (page: Page, selector: string) =>
	page.evaluate((s) => {
		const el = document.querySelector(s)!;
		const r = el.getBoundingClientRect();
		window.scrollTo({ top: r.top + scrollY + r.height / 2 - innerHeight / 2, behavior: "instant" });
	}, selector);

async function expectFinished(page: Page, shape: string) {
	const box = page.locator("#focus .focus__stick");
	await expect(box).toHaveAttribute("data-shape", shape);
	await expect(box).toHaveAttribute("data-drawn", shape, { timeout: 1500 });
	await expect(box).toHaveAttribute("data-settled", "true", { timeout: 1500 });
	await expect(box).toBeInViewport();
}

test.describe("the follower at 1440", () => {
	test.use({ viewport: { width: 1440, height: 900 } });

	test("beside each section's heading it shows that section's finished shape", async ({ page }) => {
		await recordFrames(page);
		await page.goto(ROUTE);
		for (const [head, shape] of SECTIONS) {
			await centre(page, head);
			await expectFinished(page, shape);
		}
		await expectUnseenSwaps(page);
	});

	test("at the 01 / Focus band it shows nothing or the first section's shape, never the face", async ({ page }) => {
		await recordFrames(page);
		await page.goto(ROUTE);
		const band = page.locator(".frame-band").first();
		await expect(band).toContainText("Focus");
		await centre(page, ".frame-band");
		await page.waitForTimeout(600);
		const box = page.locator("#focus .focus__stick");
		expect(["none", "graph"]).toContain(await box.getAttribute("data-drawn"));
		expect(await box.getAttribute("data-settled")).toBe("true");
		for (const drawn of await drawnSoFar(page)) expect(["none", "graph"]).toContain(drawn);
	});

	test("a fast scroll never shows anything but a finished shape, and lands on the right one", async ({ page }) => {
		await recordFrames(page);
		await page.goto(ROUTE);
		await page.mouse.move(700, 450);
		// A fling down through every section and back up, no pauses.
		for (let i = 0; i < 30; i++) await page.mouse.wheel(0, 220);
		for (let i = 0; i < 30; i++) await page.mouse.wheel(0, -160);
		await settleScroll(page);
		// Jumps straight between distant sections.
		for (const [head] of [SECTIONS[5], SECTIONS[0], SECTIONS[4], SECTIONS[1]]) await centre(page, head);
		await expectFinished(page, "bag");
		expect(await expectUnseenSwaps(page)).toBeGreaterThan(2);
	});

	test("loading mid-page shows the shape for where you are, straight away", async ({ page }) => {
		await page.goto(ROUTE);
		await centre(page, "#aeo-head");
		await expectFinished(page, "answer");
		await recordFrames(page);
		await page.reload();
		await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(500);
		await expectFinished(page, "answer");
		expect(new Set(distinct(await drawnSoFar(page)))).toEqual(new Set(["none", "answer"]));
	});

	test("a deep link to a section opens on that section's shape", async ({ page }) => {
		await recordFrames(page);
		await page.goto(`${ROUTE}#aeo-head`);
		await expectFinished(page, "answer");
		await expectUnseenSwaps(page);
	});
});

test.describe("the section shapes at 390", () => {
	test.use({ viewport: { width: 390, height: 844 } });

	test("each heading in view sits under its own finished, still shape", async ({ page }) => {
		await page.goto(ROUTE);
		await expect(page.locator(".focus__rail")).toBeHidden();
		for (const [head, shape] of SECTIONS) {
			if (head === "#web-head") continue;
			await centre(page, head);
			const mark = page.locator(`.focus__sec:has(${head}) .focus__mark`);
			await expect(mark).toBeInViewport();
			await expect(mark).toHaveAttribute("data-shape", shape);
			await expect(mark).toHaveAttribute("data-drawn", shape);
			await expect(mark).toHaveAttribute("data-settled", "true");
		}
	});

	test("a fast scroll and a mid-page load still show finished shapes", async ({ page }) => {
		await page.goto(ROUTE);
		for (let i = 0; i < 25; i++) await page.mouse.wheel(0, 300);
		await settleScroll(page);
		await centre(page, "#perf-head");
		await page.reload();
		const mark = page.locator(".focus__sec:has(#perf-head) .focus__mark");
		await expect(mark).toBeInViewport();
		await expect(mark).toHaveAttribute("data-drawn", "gauge");
		await expect(mark).toHaveAttribute("data-settled", "true");
	});
});
