import { expect, test } from "@playwright/test";

import { ROUTES } from "./routes";

const BANNED = [
	/\bhire\b/i,
	/\bhiring\b/i,
	/\bservices?\b/i,
	/\bpricing\b/i,
	/\bbook (a|me)\b/i,
	/\bbooking\b/i,
	/\bfreelanc/i,
	/\bconsult(ing|ancy)\b/i,
	/\bavailable for\b/i,
	/\bopen to (work|opportunities)\b/i,
	/\bjob[- ]hunt/i,
	/\blooking for (a )?(new )?(role|job|work)\b/i,
	/\bget in touch\b/i,
	/\bcontact me\b/i,
];

test("every page renders", async ({ page }) => {
	const errors: string[] = [];
	page.on("pageerror", (error) => errors.push(error.message));
	for (const path of ROUTES) {
		const at = path || "/";
		errors.length = 0;
		const response = await page.goto(at);
		expect(response?.status(), at).toBe(200);
		const served = (await response?.text()) ?? "";
		const servedH1s = await page.evaluate(
			(html) => new DOMParser().parseFromString(html, "text/html").querySelectorAll("h1").length,
			served,
		);
		expect(servedH1s, `${at}: h1 in the server-sent HTML`).toBe(1);
		await expect(page.getByRole("heading", { level: 1 }), at).toHaveCount(1);
		await expect(page.locator('a[href^="mailto:"]'), `${at}: mailto links`).toHaveCount(0);
		const text = await page.locator("body").innerText();
		for (const pattern of BANNED) expect(text, `${at}: banned wording ${pattern}`).not.toMatch(pattern);
		for (const link of await page.locator('a[target="_blank"]').all()) {
			await expect(link, `${at}: target=_blank link needs rel=noopener`).toHaveAttribute("rel", /(^|\s)noopener(\s|$)/);
		}
		expect(errors, `${at}: page errors`).toEqual([]);
	}
});

test("a path with no page answers 404, marks no nav item current, and suggests the page it was probably meant for", async ({
	page,
}) => {
	const shownPath = (path: string) => expect(page.locator(".lost__path code")).toHaveText(path);

	const response = await page.goto("/projects/vercl");
	expect(response?.status()).toBe(404);
	await shownPath("/projects/vercl");
	await expect(page.getByRole("heading", { level: 1 })).toHaveText("Page not found");
	await expect(page.getByRole("navigation", { name: "Site" }).locator("[aria-current]")).toHaveCount(0);
	await expect(page.getByRole("link", { name: "Forward Deployed Engineer at Vercel" })).toHaveAttribute(
		"href",
		"/projects/vercel",
	);

	const robots = await page
		.locator('meta[name="robots"]')
		.evaluateAll((tags) => tags.map((tag) => tag.getAttribute("content")));
	expect(robots.some((content) => content?.includes("noindex"))).toBe(true);
	expect(robots.some((content) => content?.includes("index, follow"))).toBe(false);

	await page.goto("/missing");
	await shownPath("/missing");
	await expect(page.getByRole("heading", { level: 2, name: "Browse the site" })).toBeVisible();
	await expect(page.getByRole("heading", { name: "Suggested page" })).toHaveCount(0);
});

test("no private details or offering wording in what agents read", async ({ page, request }) => {
	const files = ["/llms.txt", "/llms-full.txt", ...ROUTES.map((path) => `/md${path}`)];
	for (const path of files) {
		const text = await (await request.get(path)).text();
		expect(text, path).not.toMatch(/cousin|family|we’ve been|London/i);
		for (const pattern of BANNED) expect(text, `${path}: banned wording ${pattern}`).not.toMatch(pattern);
	}
	for (const path of ROUTES) {
		await page.goto(path || "/");
		expect(await page.content(), path || "/").not.toContain("London");
	}
});

const LONG_MISSING_PATH = `/${"x".repeat(120)}`;

test("no page scrolls sideways at 375px", async ({ playwright, browserName, baseURL }) => {
	const browser = await playwright[browserName].launch({ ignoreDefaultArgs: ["--hide-scrollbars"] });
	try {
		const page = await browser.newPage({ baseURL, viewport: { width: 375, height: 700 } });
		for (const path of [...ROUTES, LONG_MISSING_PATH]) {
			await page.goto(path || "/");
			if (path === LONG_MISSING_PATH) await expect(page.locator(".lost__path code")).toHaveText(path);
			const layout = await page.evaluate(() => {
				const root = document.documentElement;
				window.scrollTo(500, 0);
				return {
					clientWidth: root.clientWidth,
					scrollWidth: root.scrollWidth,
					scrollX: window.scrollX,
					scrollbar: window.innerWidth - root.clientWidth,
				};
			});
			if (process.platform === "linux")
				expect(
					layout.scrollbar,
					`${path || "/"}: without a classic scrollbar this test cannot see 100vw overflow`,
				).toBeGreaterThan(0);
			expect(layout.scrollWidth, `${path || "/"}: scrollWidth`).toBeLessThanOrEqual(layout.clientWidth);
			expect(layout.scrollX, `${path || "/"}: scrollX`).toBe(0);
		}
	} finally {
		await browser.close();
	}
});

test("the default hero with reduced motion: a still face, still shapes per section, nothing following", async ({
	browser,
}) => {
	const context = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
	const page = await context.newPage();
	await page.goto("/");
	const header = page.locator("header.hero");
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
