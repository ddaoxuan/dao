import { expect, test } from "@playwright/test";

const ROUTE = "/prototypes/showcase";
const PALETTES = ["ink", "moss", "sand", "graphite", "clay"];

// His employer does not allow outside offerings, so the page must never read as one.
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
];

test.describe("showcase prototype", () => {
	test("renders the name as the only h1, with real project screenshots", async ({ page }) => {
		const errors: string[] = [];
		page.on("pageerror", (error) => errors.push(error.message));

		await page.goto(ROUTE);

		await expect(page).toHaveTitle("Dawid Daoxuan");
		const h1 = page.getByRole("heading", { level: 1 });
		await expect(h1).toHaveCount(1);
		await expect(h1).toContainText("Dawid");
		await expect(h1).toContainText("Daoxuan");

		await expect(page.getByRole("heading", { level: 2, name: "AI agents and software factories" })).toBeVisible();
		await expect(page.getByRole("heading", { level: 2, name: "Next.js e-commerce" })).toBeVisible();
		await expect(page.getByText("AI agents, software factories, Next.js e-commerce.")).toBeVisible();
		for (const name of ["Smaki Azji", "enterprise-commerce", "land-visualizer", "places-visited"]) {
			await expect(page.getByRole("heading", { level: 3, name: new RegExp(name) })).toBeVisible();
		}
		await expect(page.locator("main img")).toHaveCount(4);
		await expect(page.locator("header img")).toHaveCount(1);
		expect(errors).toEqual([]);
	});

	test("is kept out of search and describes a Person", async ({ page }) => {
		await page.goto(ROUTE);

		await expect(page.locator('head meta[name="robots"]')).toHaveAttribute("content", /noindex/);
		await expect(page.locator('head meta[property="og:title"]')).toHaveAttribute("content", "Dawid Daoxuan");

		const ld = await page.locator('script[type="application/ld+json"]').first().textContent();
		const person = JSON.parse(ld ?? "{}");
		expect(person["@type"]).toBe("Person");
		expect(person.name).toBe("Dawid Daoxuan");
		expect(person.knowsAbout).toContain("AI agents");
	});

	test("links each role to its own page", async ({ page }) => {
		await page.goto(ROUTE);
		const work = page.locator("#work");
		await expect(work.getByRole("link", { name: /Forward Deployed Engineer/ })).toHaveAttribute(
			"href",
			`${ROUTE}/work/vercel`,
		);
		await expect(work.getByRole("link", { name: /Virgin Experience Days/ })).toHaveAttribute(
			"href",
			`${ROUTE}/work/virgin-experience-days`,
		);
	});

	test("keeps the palette on internal links", async ({ page }) => {
		await page.goto(`${ROUTE}?palette=moss`);
		await expect(page.locator("#work").getByRole("link").first()).toHaveAttribute("href", /\?palette=moss$/);
	});

	test("opens every external link safely", async ({ page }) => {
		await page.goto(ROUTE);

		const external = page.locator('a[target="_blank"]');
		expect(await external.count()).toBeGreaterThan(5);
		for (const link of await external.all()) {
			await expect(link).toHaveAttribute("rel", /noopener/);
		}
	});

	test("never uses offering or job-hunting wording", async ({ page }) => {
		await page.goto(ROUTE);

		const text = await page.locator("body").innerText();
		for (const pattern of BANNED) {
			expect(text, `banned wording ${pattern}`).not.toMatch(pattern);
		}
	});

	test("renders every palette with its own field colour", async ({ page }) => {
		const fields = new Set<string>();
		for (const name of PALETTES) {
			await page.goto(`${ROUTE}?palette=${name}`);
			await expect(page.locator(".sc")).toHaveAttribute("data-theme", name);
			await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
			const colours = await page.evaluate(() => ({
				hero: getComputedStyle(document.querySelector(".hero")!).backgroundColor,
				band: getComputedStyle(document.querySelector(".projects")!).backgroundColor,
				about: getComputedStyle(document.querySelector(".about")!).backgroundColor,
			}));
			expect(colours.about).toBe(colours.hero);
			fields.add(`${colours.hero}|${colours.band}`);
		}
		expect(fields.size).toBe(PALETTES.length);

		await page.goto(`${ROUTE}?palette=neon`);
		await expect(page.locator(".sc")).toHaveAttribute("data-theme", "ink");
	});

	test("email dialog opens, traps focus, closes on Escape and returns focus", async ({ page }) => {
		await page.goto(ROUTE);
		const trigger = page.locator(".topbar").getByRole("button", { name: "Email me" });
		await trigger.click();

		const dialog = page.getByRole("dialog", { name: "Send me a message" });
		await expect(dialog).toBeVisible();
		await expect(dialog.getByLabel("Name")).toBeFocused();

		for (let i = 0; i < 12; i++) {
			await page.keyboard.press("Tab");
			const inside = await dialog.evaluate((node) => node.contains(document.activeElement));
			expect(inside).toBe(true);
		}

		await page.keyboard.press("Escape");
		await expect(dialog).toBeHidden();
		await expect(trigger).toBeFocused();
	});

	test("email dialog validates, then falls back to a composed mailto when sending isn't configured", async ({ page }) => {
		await page.goto(ROUTE);
		await page.locator(".topbar").getByRole("button", { name: "Email me" }).click();
		const dialog = page.getByRole("dialog", { name: "Send me a message" });

		await dialog.getByRole("button", { name: "Send message" }).click();
		await expect(dialog.getByText("Enter your name.")).toBeVisible();

		await dialog.getByLabel("Name").fill("Ada Lovelace");
		await dialog.getByLabel("Email").fill("ada@example.com");
		await dialog.getByLabel("Message").fill("I read your post on software factories.");
		// The server refuses forms filled in under three seconds.
		await page.waitForTimeout(3200);
		await dialog.getByRole("button", { name: "Send message" }).click();

		const open = dialog.getByRole("link", { name: "Open in your mail app" });
		await expect(open).toBeVisible();
		const mailto = await open.getAttribute("href");
		expect(mailto).toMatch(/^mailto:/);
		const params = new URLSearchParams(mailto!.split("?")[1]);
		expect(params.get("subject")).toBe("Hello from Ada Lovelace");
		expect(params.get("body")).toContain("I read your post on software factories.");
		expect(params.get("body")).toContain("ada@example.com");
	});

	test("copy address shows a toast", async ({ page, context }) => {
		await context.grantPermissions(["clipboard-read", "clipboard-write"]);
		await page.goto(ROUTE);
		await page.locator(".topbar").getByRole("button", { name: "Email me" }).click();
		await page.getByRole("dialog").getByRole("button", { name: "Copy address" }).click();
		await expect(page.getByText("Address copied")).toBeVisible();
	});

	test("does not scroll sideways at 375px with classic scrollbars", async ({
		playwright,
		browserName,
		baseURL,
	}) => {
		const browser = await playwright[browserName].launch({
			ignoreDefaultArgs: ["--hide-scrollbars"],
		});

		try {
			const page = await browser.newPage({ baseURL, viewport: { width: 375, height: 700 } });
			await page.goto(ROUTE);

			const layout = await page.evaluate(() => {
				const root = document.documentElement;
				window.scrollTo(500, 0);
				return {
					clientWidth: root.clientWidth,
					scrollWidth: root.scrollWidth,
					scrollX: window.scrollX,
				};
			});

			expect(layout.scrollWidth).toBeLessThanOrEqual(layout.clientWidth);
			expect(layout.scrollX).toBe(0);
		} finally {
			await browser.close();
		}
	});
});
