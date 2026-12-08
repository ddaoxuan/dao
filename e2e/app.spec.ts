import { expect, test } from "@playwright/test";

const PATH = "/prototypes/app";

// Offerings and job-hunting wording the owner's employer rules out.
const BANNED = [
	/\bhire me\b/i,
	/\bfor hire\b/i,
	/\bavailable for\b/i,
	/\bopen to (work|opportunities|new roles)\b/i,
	/\bfreelanc/i,
	/\bconsult(ing|ancy)\b/i,
	/\bpricing\b/i,
	/\bbook a (call|meeting)\b/i,
	/\bmy services\b/i,
	/\blooking for (a )?(new )?(role|job|opportunit)/i,
];

test.describe("app shell variant", () => {
	test("renders with one h1, metadata and a Person JSON-LD", async ({ page }) => {
		const errors: string[] = [];
		page.on("pageerror", (e) => errors.push(e.message));
		page.on("console", (m) => {
			if (m.type() === "error" && !m.text().includes("/_vercel/") && !m.location().url.includes("/_vercel/")) {
				errors.push(m.text());
			}
		});

		const response = await page.goto(PATH, { waitUntil: "networkidle" });
		expect(response?.status()).toBe(200);

		await expect(page.locator("h1")).toHaveCount(1);
		await expect(page.locator("h1")).toHaveText("Dawid Daoxuan");
		await expect(page).toHaveTitle(/Dawid Daoxuan/);
		await expect(page.locator('head meta[name="robots"]')).toHaveAttribute("content", /noindex/);
		await expect(page.locator('head meta[name="description"]')).toHaveAttribute("content", /Forward Deployed Engineer at Vercel/);
		await expect(page.locator('head meta[property="og:image"]')).toHaveAttribute("content", /\S/);

		const ld = await page.locator('script[type="application/ld+json"]').first().textContent();
		expect(JSON.parse(ld ?? "{}")["@type"]).toBe("Person");

		for (const name of ["Overview", "Work", "Open source", "Projects", "Writing", "Setup", "About"]) {
			await expect(page.getByRole("navigation", { name: "Sections" }).getByRole("link", { name: new RegExp(`^${name}`) })).toBeVisible();
		}
		await expect(page.getByRole("img", { name: /enterprise-commerce demo/ })).toBeVisible();
		expect(errors).toEqual([]);
	});

	test("uses no offering or job-hunting wording", async ({ page }) => {
		await page.goto(PATH);
		const text = await page.locator("body").innerText();
		for (const pattern of BANNED) expect(text).not.toMatch(pattern);
	});

	test("the command palette opens with the shortcut and jumps to a section", async ({ page }) => {
		await page.goto(PATH);
		await page.keyboard.press("ControlOrMeta+k");
		const dialog = page.getByRole("dialog", { name: "Command menu" });
		await expect(dialog).toBeVisible();
		const input = dialog.getByRole("combobox");
		await expect(input).toBeFocused();

		await input.fill("writ");
		await expect(dialog.getByRole("option")).toHaveCount(1);
		await page.keyboard.press("Enter");
		await expect(dialog).toBeHidden();
		await expect(page).toHaveURL(/#writing$/);
		await expect(page.locator("#writing")).toBeInViewport();
		await expect(page.getByRole("link", { name: /^Writing/ })).toHaveAttribute("aria-current", "true");
	});

	test("the palette closes on Escape and offers the external links", async ({ page }) => {
		await page.goto(PATH);
		await page.getByRole("button", { name: /Jump to/ }).click();
		const dialog = page.getByRole("dialog", { name: "Command menu" });
		await dialog.getByRole("combobox").fill("land");
		await expect(dialog.getByRole("option", { name: /land-visualizer/ })).toBeVisible();
		await page.keyboard.press("Escape");
		await expect(dialog).toBeHidden();
	});
});

test.describe("app shell variant on a phone", () => {
	test.use({ viewport: { width: 375, height: 800 } });

	test("the sidebar becomes a menu sheet", async ({ page }) => {
		await page.goto(PATH);
		const nav = page.getByRole("navigation", { name: "Sections" });
		await expect(nav).toBeHidden();
		await page.getByRole("button", { name: "Open sections" }).click();
		await expect(nav).toBeVisible();
		await nav.getByRole("link", { name: /^Projects/ }).click();
		await expect(nav).toBeHidden();
		await expect(page.locator("#projects")).toBeInViewport();
	});

	test("does not scroll sideways at 375px with classic scrollbars", async ({ playwright, browserName, baseURL }) => {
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
});
