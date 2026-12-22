import { expect, type Page, test } from "@playwright/test";

const ALLOWED = new Set(["none", "graph", "bag", "gauge"]);
const MAX_DOT_SHAPE_UNITS_PER_FRAME = 0.35;

async function recordFrames(page: Page) {
	await page.addInitScript(() => {
		const w = window as unknown as { __frames: string[] };
		w.__frames = [];
		const tick = () => {
			const box = document.querySelector<HTMLElement>(".focus__stick");
			if (box?.dataset.drawn) {
				const r = box.getBoundingClientRect();
				const seen = r.bottom > 0 && r.top < innerHeight ? 1 : 0;
				const d = box.dataset;
				w.__frames.push([d.drawn, d.alpha ?? "0", seen, d.step ?? "NaN"].join("@"));
			}
			requestAnimationFrame(tick);
		};
		requestAnimationFrame(tick);
	});
}
type Sample = { drawn: string; alpha: number; seen: boolean; step: number };
const samples = async (page: Page): Promise<Sample[]> =>
	(await page.evaluate(() => (window as unknown as { __frames: string[] }).__frames)).map((s) => {
		const [drawn, alpha, seen, step] = s.split("@");
		return { drawn, alpha: Number(alpha), seen: seen === "1", step: Number(step) };
	});

function expectNoJumps(seq: Sample[]) {
	for (const s of seq) {
		expect(ALLOWED.has(s.drawn)).toBe(true);
		if (s.seen && s.alpha > 0) {
			expect(Number.isFinite(s.step), "a frame with no data-step").toBe(true);
			expect(s.step).toBeLessThanOrEqual(MAX_DOT_SHAPE_UNITS_PER_FRAME);
		}
	}
}

const centre = (page: Page, selector: string) =>
	page.evaluate((s) => {
		const el = document.querySelector(s)!;
		const r = el.getBoundingClientRect();
		window.scrollTo({ top: r.top + scrollY + r.height / 2 - innerHeight / 2, behavior: "instant" });
	}, selector);

async function expectFinished(page: Page, shape: string) {
	const box = page.locator("#focus .focus__stick");
	await expect(box).toHaveAttribute("data-shape", shape);
	await expect(box).toHaveAttribute("data-settled", "true", { timeout: 3000 });
	await expect(box).toHaveAttribute("data-drawn", shape);
	await expect(box).toHaveAttribute("data-progress", "1.000");
	await expect(box).toBeInViewport();
}

async function startMorphOnClockPausedBeforeLoad(page: Page) {
	await page.clock.install({ time: 0 });
	await page.clock.pauseAt(60_000);
	await recordFrames(page);
	await page.goto("/");
	await centre(page, "#agents-head");
	await page.clock.runFor(2000);
	await expectFinished(page, "graph");
	await centre(page, "#commerce-head");
	await page.clock.runFor(200);
	const box = page.locator("#focus .focus__stick");
	await expect(box).toHaveAttribute("data-from", "graph");
	const progress = Number(await box.getAttribute("data-progress"));
	expect(progress).toBeGreaterThan(0);
	expect(progress).toBeLessThan(1);
}

test.describe("the follower at 1440", () => {
	test.use({ viewport: { width: 1440, height: 900 } });

	test("a frame that arrives late mid-morph moves no dot more than a step", async ({ page }) => {
		await startMorphOnClockPausedBeforeLoad(page);
		await page.clock.fastForward(600);
		await page.clock.runFor(3000);
		await expectFinished(page, "bag");
		expectNoJumps(await samples(page));
	});

	test("a morph that stood still while the page was hidden moves no dot more than a step when it returns", async ({
		page,
	}) => {
		const setHidden = (hidden: boolean) =>
			page.evaluate((h) => {
				Object.defineProperty(document, "hidden", { configurable: true, get: () => h });
				document.dispatchEvent(new Event("visibilitychange"));
			}, hidden);
		await startMorphOnClockPausedBeforeLoad(page);
		await setHidden(true);
		await page.clock.runFor(2000);
		await setHidden(false);
		await page.clock.runFor(3000);
		await expectFinished(page, "bag");
		expectNoJumps(await samples(page));
	});
});
