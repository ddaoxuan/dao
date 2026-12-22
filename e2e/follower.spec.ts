import { expect, type Page, test } from "@playwright/test";

/*
 * The follower beside the home sections shows one finished shape per section and flows between
 * them: when a section takes over, every dot travels from the shape it is leaving to the next one
 * over a timed, eased morph (about 1.45s), not tied to the scroll position. It never shows the face,
 * never jumps a dot, and re-aims mid-flow from where the dots are.
 * On the box: data-drawn is the shape shown or being flowed into, data-from the one being left,
 * data-progress the morph's 0..1, data-alpha how strongly it is drawn, data-step the furthest any
 * dot moved in the last frame, data-settled "true" once the wanted shape is complete and still.
 */

const SECTIONS = [
	["#agents-head", "graph"],
	["#commerce-head", "bag"],
	["#web-head", "gauge"],
	["#seo-head", "gauge"],
	["#aeo-head", "gauge"],
	["#perf-head", "gauge"],
] as const;
const ALLOWED = new Set(["none", "graph", "bag", "gauge"]);
/** The furthest a dot may move in one frame, in shape units (the shape spans -1..1): anything more is a jump. */
const MAX_STEP = 0.35;

/** Records the follower's state on every frame, from before the page's own scripts run. */
async function recordFrames(page: Page) {
	await page.addInitScript(() => {
		const w = window as unknown as { __frames: string[] };
		w.__frames = [];
		const tick = (time: number) => {
			const box = document.querySelector<HTMLElement>(".focus__stick");
			if (box?.dataset.drawn) {
				const r = box.getBoundingClientRect();
				const seen = r.bottom > 0 && r.top < innerHeight ? 1 : 0;
				const d = box.dataset;
				w.__frames.push(
					[d.drawn, d.alpha ?? "0", seen, d.from ?? "", d.progress ?? "1", d.step ?? "0", time.toFixed(1)].join("@"),
				);
			}
			requestAnimationFrame(tick);
		};
		requestAnimationFrame(tick);
	});
}
type Sample = {
	drawn: string;
	alpha: number;
	seen: boolean;
	from: string;
	progress: number;
	step: number;
	time: number;
};
const samples = async (page: Page): Promise<Sample[]> =>
	(await page.evaluate(() => (window as unknown as { __frames: string[] }).__frames)).map((s) => {
		const [drawn, alpha, seen, from, progress, step, time] = s.split("@");
		return {
			drawn,
			alpha: Number(alpha),
			seen: seen === "1",
			from,
			progress: Number(progress),
			step: Number(step),
			time: Number(time),
		};
	});
const distinct = (seq: string[]) => seq.filter((v, i) => i === 0 || seq[i - 1] !== v);

/** Only section shapes, and no dot ever jumps while it can be seen. */
function expectNoJumps(seq: Sample[]) {
	for (const s of seq) {
		expect(ALLOWED.has(s.drawn)).toBe(true);
		if (s.seen && s.alpha > 0) expect(s.step).toBeLessThanOrEqual(MAX_STEP);
	}
}

/** The morphs seen on screen: each run of frames flowing from one shape into another, with how long it took. */
function morphs(seq: Sample[]) {
	const out: { from: string; to: string; ms: number; mid: boolean }[] = [];
	let cur: { from: string; to: string; t0: number; mid: boolean } | null = null;
	for (const s of seq) {
		const flowing = s.from !== "" && s.seen && s.alpha > 0;
		if (flowing && (!cur || cur.from !== s.from || cur.to !== s.drawn))
			cur = { from: s.from, to: s.drawn, t0: s.time, mid: false };
		if (flowing && cur && s.progress > 0.35 && s.progress < 0.65) cur.mid = true;
		if (!flowing && cur) {
			out.push({ from: cur.from, to: cur.to, ms: s.time - cur.t0, mid: cur.mid });
			cur = null;
		}
	}
	return out;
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

/** The wanted shape, complete and still once the morph has landed. */
async function expectFinished(page: Page, shape: string) {
	const box = page.locator("#focus .focus__stick");
	await expect(box).toHaveAttribute("data-shape", shape);
	await expect(box).toHaveAttribute("data-settled", "true", { timeout: 3000 });
	await expect(box).toHaveAttribute("data-drawn", shape);
	await expect(box).toHaveAttribute("data-progress", "1.000");
	await expect(box).toBeInViewport();
}

test.describe("the follower at 1440", () => {
	test.use({ viewport: { width: 1440, height: 900 } });

	test("beside each section's heading it settles on that section's finished shape", async ({ page }) => {
		await recordFrames(page);
		await page.goto("/");
		for (const [head, shape] of SECTIONS) {
			await centre(page, head);
			await expectFinished(page, shape);
		}
		expectNoJumps(await samples(page));
	});

	test("the SEO, AEO and performance rows are text only under one gauge; there is no magnifier", async ({ page }) => {
		await page.goto("/");
		for (const head of ["#seo-head", "#aeo-head", "#perf-head"]) {
			const row = page.locator(`.focus__sec:has(${head})`);
			await expect(row.locator(".focus__mark")).toHaveCount(0);
			await expect(row.locator("[data-accent-at]")).toHaveCount(0);
		}
		const order = await page
			.locator("#focus [data-accent-at]")
			.evaluateAll((els) => els.map((el) => (el as HTMLElement).dataset.accentAt));
		expect(order).toEqual(["graph", "bag", "gauge"]);
	});

	test("each section change is a visible, timed morph that flows from one finished shape to the next", async ({
		page,
	}) => {
		await recordFrames(page);
		await page.goto("/");
		await centre(page, "#agents-head");
		await expectFinished(page, "graph");
		for (const [head, shape] of [
			["#commerce-head", "bag"],
			["#web-head", "gauge"],
		] as const) {
			await centre(page, head);
			// Not scrubbed: with the page still, the dots are mid-flow, then land on their own.
			await expect
				.poll(async () => Number(await page.locator("#focus .focus__stick").getAttribute("data-progress")))
				.toBeGreaterThan(0.2);
			await expectFinished(page, shape);
		}
		const seq = await samples(page);
		expectNoJumps(seq);
		const seen = morphs(seq);
		expect(seen.map((m) => `${m.from}>${m.to}`)).toEqual(["graph>bag", "bag>gauge"]);
		for (const m of seen) {
			expect(m.mid).toBe(true);
			expect(m.ms).toBeGreaterThan(1200);
			expect(m.ms).toBeLessThan(2200);
		}
	});

	test("it lands before the heading reaches reading position on an ordinary scroll", async ({ page }) => {
		await page.goto("/");
		await centre(page, "#agents-head");
		await expectFinished(page, "graph");
		await page.mouse.move(700, 450);
		const box = page.locator("#focus .focus__stick");
		// Scroll at a reading pace until the commerce heading is a third of the way down the screen.
		for (let i = 0; i < 80; i++) {
			const top = await page.locator("#commerce-head").evaluate((el) => el.getBoundingClientRect().top / innerHeight);
			if (top < 0.34) break;
			await page.mouse.wheel(0, 60);
			await page.waitForTimeout(110);
		}
		await expect(box).toHaveAttribute("data-drawn", "bag");
		await expect(box).toHaveAttribute("data-settled", "true");
	});

	test("at the 01 / Focus band it shows nothing or the first section's shape, never the face", async ({ page }) => {
		await recordFrames(page);
		await page.goto("/");
		const band = page.locator(".frame-band").first();
		await expect(band).toContainText("Focus");
		await centre(page, ".frame-band");
		await page.waitForTimeout(600);
		const box = page.locator("#focus .focus__stick");
		expect(["none", "graph"]).toContain(await box.getAttribute("data-drawn"));
		for (const s of await samples(page)) expect(["none", "graph"]).toContain(s.drawn);
	});

	test("fast scrolls re-aim the dots from where they are, never jump, and land on the right shape", async ({
		page,
	}) => {
		await recordFrames(page);
		await page.goto("/");
		await page.mouse.move(700, 450);
		// A fling down through every section and back up, no pauses.
		for (let i = 0; i < 30; i++) await page.mouse.wheel(0, 220);
		for (let i = 0; i < 30; i++) await page.mouse.wheel(0, -160);
		await settleScroll(page);
		// Jumps straight between distant sections, faster than a morph.
		for (const [head] of [SECTIONS[5], SECTIONS[0], SECTIONS[3], SECTIONS[1]]) {
			await centre(page, head);
			await page.waitForTimeout(250);
		}
		await expectFinished(page, "bag");
		const seq = await samples(page);
		expectNoJumps(seq);
		// At least one morph was re-aimed mid-flow (a new target while the last had not landed).
		const retargets = seq.filter(
			(s, i) => i > 0 && s.seen && s.from !== "" && seq[i - 1].from !== "" && s.drawn !== seq[i - 1].drawn,
		).length;
		expect(retargets).toBeGreaterThan(0);
	});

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

	test("loading mid-page shows the shape for where you are, straight away", async ({ page }) => {
		await page.goto("/");
		await centre(page, "#perf-head");
		await expectFinished(page, "gauge");
		await recordFrames(page);
		await page.reload();
		await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(500);
		await expectFinished(page, "gauge");
		const seq = await samples(page);
		expect(new Set(distinct(seq.map((s) => s.drawn)))).toEqual(new Set(["none", "gauge"]));
		expectNoJumps(seq);
	});

	for (const [head, shape] of [
		["#commerce-head", "bag"],
		["#seo-head", "gauge"],
		["#perf-head", "gauge"],
	] as const) {
		test(`a deep link to ${head} lands the heading at reading height beside its own shape`, async ({ page }) => {
			await recordFrames(page);
			await page.goto(`/${head}`);
			await settleScroll(page);
			await expectFinished(page, shape);
			const top = await page.locator(head).evaluate((el) => el.getBoundingClientRect().top / innerHeight);
			expect(top).toBeGreaterThan(0.25);
			expect(top).toBeLessThan(0.6);
			expectNoJumps(await samples(page));
		});
	}

	test("past the last section it fades to nothing", async ({ page }) => {
		await page.goto("/");
		await centre(page, "#perf-head");
		await expectFinished(page, "gauge");
		await page.evaluate(() => {
			const end = document.querySelector("[data-accent-end]")!;
			window.scrollTo({ top: end.getBoundingClientRect().top + scrollY - innerHeight * 0.2, behavior: "instant" });
		});
		const box = page.locator("#focus .focus__stick");
		await expect(box).toHaveAttribute("data-shape", "none");
		await expect(box).toHaveAttribute("data-drawn", "none");
		await expect(box).toHaveAttribute("data-settled", "true");
	});
});

test.describe("the section shapes at 390", () => {
	test.use({ viewport: { width: 390, height: 844 } });

	test("each section heading sits under its own finished, still shape; the run's rows have none", async ({ page }) => {
		await page.goto("/");
		await expect(page.locator(".focus__rail")).toBeHidden();
		for (const [head, shape] of SECTIONS) {
			if (["#seo-head", "#aeo-head", "#perf-head"].includes(head)) {
				await expect(page.locator(`.focus__sec:has(${head}) .focus__mark`)).toHaveCount(0);
				continue;
			}
			await centre(page, head);
			const mark = page.locator(
				head === "#web-head" ? ".focus__runhead .focus__mark" : `.focus__sec:has(${head}) .focus__mark`,
			);
			await expect(mark).toBeInViewport();
			await expect(mark).toHaveAttribute("data-shape", shape);
			await expect(mark).toHaveAttribute("data-drawn", shape);
			await expect(mark).toHaveAttribute("data-settled", "true");
			await expect(mark).toHaveAttribute("data-progress", "1.000");
		}
	});

	test("a fast scroll and a mid-page load still show finished shapes", async ({ page }) => {
		await page.goto("/");
		for (let i = 0; i < 25; i++) await page.mouse.wheel(0, 300);
		await settleScroll(page);
		for (const mark of await page.locator(".focus__mark").all()) {
			await expect(mark).toHaveAttribute("data-settled", "true");
			expect(await mark.getAttribute("data-drawn")).toBe(await mark.getAttribute("data-shape"));
		}
		await centre(page, "#web-head");
		await page.reload();
		const mark = page.locator(".focus__runhead .focus__mark");
		await expect(mark).toBeInViewport();
		await expect(mark).toHaveAttribute("data-drawn", "gauge");
		await expect(mark).toHaveAttribute("data-settled", "true");
	});

	test("no horizontal scroll at 375", async ({ page }) => {
		await page.setViewportSize({ width: 375, height: 812 });
		await page.goto("/");
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
	});
});
