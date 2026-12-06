import { expect, test } from "@playwright/test";

const SOCIAL_LINKS = [
	{ name: /Follow me on Twitter/i, href: "https://go.daoxuan.dev/x?utm_source=website" },
	{ name: /Connect on LinkedIn/i, href: "https://go.daoxuan.dev/linkedin?utm_source=website" },
	{ name: /Check out my GitHub/i, href: "https://go.daoxuan.dev/github?utm_source=website" },
];

test.describe("home page", () => {
	test("serves the introduction with the right metadata", async ({ page }) => {
		await page.goto("/");

		await expect(page).toHaveTitle("Dawid Dao Xuan");
		await expect(page.getByRole("heading", { level: 1 })).toContainText("Dawid");
	});

	test("points every social button at its destination, opened safely", async ({
		page,
	}) => {
		await page.goto("/");

		for (const { name, href } of SOCIAL_LINKS) {
			const link = page.getByRole("link", { name });

			await expect(link).toHaveAttribute("href", href);
			await expect(link).toHaveAttribute("target", "_blank");
			await expect(link).toHaveAttribute("rel", /noopener/);
			await expect(link).toHaveAttribute("rel", /noreferrer/);
		}
	});

	test("renders without client-side errors", async ({ page }) => {
		const errors: string[] = [];

		// Vercel Analytics and Speed Insights have no endpoint outside a Vercel
		// deployment, so their 404s are expected noise here. Everything else --
		// hydration mismatches, thrown errors, real broken assets -- must fail.
		const isDeploymentOnlyNoise = (message: {
			text(): string;
			location(): { url: string };
		}) =>
			message.text().includes("/_vercel/") ||
			message.location().url.includes("/_vercel/");

		page.on("console", (message) => {
			if (message.type() === "error" && !isDeploymentOnlyNoise(message)) {
				errors.push(`${message.text()} (${message.location().url})`);
			}
		});
		page.on("pageerror", (error) => {
			errors.push(error.message);
		});

		await page.goto("/", { waitUntil: "networkidle" });

		expect(errors).toEqual([]);
	});
});

test.describe("home page on a narrow screen with classic scrollbars", () => {
	// Headless Chromium hides scrollbars by default, which hides the bug: a
	// background sized to the viewport width (100vw) overflows the page once a
	// vertical scrollbar takes layout width, as it does on Windows, Linux and
	// macOS with "always show scrollbars". 400px tall makes the page scroll.
	// Launch options can't change inside a describe group, so this test starts
	// its own browser.
	test("does not scroll sideways", async ({
		playwright,
		browserName,
		baseURL,
	}) => {
		const browser = await playwright[browserName].launch({
			ignoreDefaultArgs: ["--hide-scrollbars"],
		});

		try {
			const page = await browser.newPage({
				baseURL,
				viewport: { width: 375, height: 400 },
			});
			await page.goto("/");

			const layout = await page.evaluate(() => {
				const root = document.documentElement;
				const scrollbarWidth = window.innerWidth - root.clientWidth;
				window.scrollTo(500, 0);

				return {
					scrollbarWidth,
					clientWidth: root.clientWidth,
					scrollWidth: root.scrollWidth,
					scrollX: window.scrollX,
				};
			});

			// Without a scrollbar taking width this test proves nothing.
			expect(layout.scrollbarWidth).toBeGreaterThan(0);
			expect(layout.scrollWidth).toBeLessThanOrEqual(layout.clientWidth);
			expect(layout.scrollX).toBe(0);
		} finally {
			await browser.close();
		}
	});
});

test.describe("home page metadata", () => {
	const SITE_URL = "https://www.daoxuan.dev";

	test("describes the current role for search and link previews", async ({
		page,
	}) => {
		await page.goto("/");

		const meta = (selector: string) => page.locator(`head meta[${selector}]`);

		await expect(meta('name="description"')).toHaveAttribute(
			"content",
			/^Forward Deployed Engineer at Vercel/,
		);
		await expect(meta('property="og:title"')).toHaveAttribute(
			"content",
			"Dawid Dao Xuan",
		);
		await expect(meta('property="og:description"')).toHaveAttribute(
			"content",
			/^Forward Deployed Engineer at Vercel/,
		);
		await expect(meta('property="og:url"')).toHaveAttribute("content", SITE_URL);
		await expect(meta('name="twitter:card"')).toHaveAttribute(
			"content",
			"summary",
		);
		await expect(meta('name="twitter:title"')).toHaveAttribute(
			"content",
			"Dawid Dao Xuan",
		);
		await expect(meta('name="twitter:description"')).toHaveAttribute(
			"content",
			/^Forward Deployed Engineer at Vercel/,
		);
	});
});
