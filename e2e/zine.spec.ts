import { expect, test } from "@playwright/test";

const BASE = "/prototypes/zine";
const POST_SLUGS = [
	"partial-prerendering-product-pages",
	"what-a-forward-deployed-engineer-does",
	"cache-tags-for-a-big-catalogue",
	"killing-layout-shift-on-listing-pages",
];
const ROUTES = [BASE, `${BASE}/blog`, ...POST_SLUGS.map((slug) => `${BASE}/blog/${slug}`)];
const SOCIAL_HREFS = [
	"https://go.daoxuan.dev/x?utm_source=website",
	"https://go.daoxuan.dev/linkedin?utm_source=website",
	"https://go.daoxuan.dev/github?utm_source=website",
];

test.describe("zine home", () => {
	test("introduces Dawid with the bio and the three social links", async ({ page }) => {
		await page.goto(BASE);

		await expect(page.getByRole("heading", { level: 1 })).toContainText("Dawid");
		await expect(page.getByText(/Forward Deployed Engineer at Vercel\. 5\+ years building high-performance e-commerce storefronts with Next\.js/)).toBeVisible();

		const links = page.getByRole("list", { name: "Elsewhere" }).getByRole("link");
		await expect(links).toHaveCount(3);
		for (const [index, href] of SOCIAL_HREFS.entries()) {
			await expect(links.nth(index)).toHaveAttribute("href", href);
			await expect(links.nth(index)).toHaveAttribute("target", "_blank");
			await expect(links.nth(index)).toHaveAttribute("rel", "noopener noreferrer");
		}
	});

	test("links to the blog, projects and say-hi, with marquee and tilted stickers", async ({ page }) => {
		await page.goto(BASE);

		const nav = page.getByRole("navigation", { name: "Zine" });
		await expect(nav.getByRole("link", { name: "Blog" })).toHaveAttribute("href", `${BASE}/blog`);
		await expect(nav.getByRole("link", { name: "Projects" })).toHaveAttribute("href", `${BASE}#projects`);
		await expect(nav.getByRole("link", { name: "Say hi" })).toHaveAttribute("href", `${BASE}#say-hi`);

		await nav.getByRole("link", { name: "Say hi" }).click();
		await expect(page).toHaveURL(new RegExp(`${BASE}#say-hi$`));
		await expect(page.getByRole("heading", { level: 2, name: "Say hi" })).toBeInViewport();

		await expect(page.locator("[data-marquee-track]")).toHaveCount(1);
		const animation = await page
			.locator("[data-marquee-track]")
			.evaluate((track) => getComputedStyle(track).animationName);
		expect(animation).not.toBe("none");

		const stickers = page.locator("[data-sticker]");
		expect(await stickers.count()).toBeGreaterThanOrEqual(5);
		const transform = await stickers.first().evaluate((el) => getComputedStyle(el).rotate);
		expect(transform).not.toBe("none");
	});

	test("stops the marquee for people who ask for reduced motion", async ({ page }) => {
		await page.emulateMedia({ reducedMotion: "reduce" });
		await page.goto(BASE);

		const animation = await page
			.locator("[data-marquee-track]")
			.evaluate((track) => getComputedStyle(track).animationName);
		expect(animation).toBe("none");
	});
});

test.describe("zine blog", () => {
	test("lists every post, each linking to its page", async ({ page }) => {
		await page.goto(`${BASE}/blog`);

		await expect(page.getByRole("heading", { level: 1, name: "The Blog" })).toBeVisible();
		const cards = page.getByRole("main").getByRole("listitem").getByRole("link");
		await expect(cards).toHaveCount(POST_SLUGS.length);
		for (const [index, slug] of POST_SLUGS.entries()) {
			await expect(cards.nth(index)).toHaveAttribute("href", `${BASE}/blog/${slug}`);
		}

		await cards.first().click();
		await expect(page).toHaveURL(`${BASE}/blog/${POST_SLUGS[0]}`);
		await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
	});

	for (const slug of POST_SLUGS) {
		test(`renders the post ${slug} with a code block and a placeholder mark`, async ({ page }) => {
			await page.goto(`${BASE}/blog/${slug}`);

			const title = await page.getByRole("heading", { level: 1 }).textContent();
			expect(title?.length).toBeGreaterThan(10);
			await expect(page).toHaveTitle(`${title} · Dawid Dao Xuan's Zine`);
			expect(await page.locator("article p").count()).toBeGreaterThanOrEqual(3);
			await expect(page.locator("pre code").first()).not.toBeEmpty();
			await expect(page.getByText(/Placeholder post/)).toBeVisible();
		});
	}

	test("answers an unknown slug with a 404", async ({ page }) => {
		const response = await page.goto(`${BASE}/blog/no-such-post`);

		expect(response?.status()).toBe(404);
	});
});

test.describe("zine projects", () => {
	test("shows case-study cards with problem, build, stack and links", async ({ page }) => {
		await page.goto(`${BASE}#projects`);

		const section = page.locator("#projects");
		await expect(section.getByRole("heading", { level: 2, name: "Projects" })).toBeVisible();
		await expect(section.getByText(/Placeholder projects/)).toBeVisible();

		const cards = section.getByRole("article");
		expect(await cards.count()).toBeGreaterThanOrEqual(3);
		for (const card of await cards.all()) {
			await expect(card.getByRole("heading", { level: 3 })).not.toBeEmpty();
			await expect(card.getByText("The problem")).toBeVisible();
			await expect(card.getByText("What I built")).toBeVisible();
			await expect(card.getByText("Stack")).toBeVisible();
			await expect(card.getByRole("link")).toHaveAttribute("rel", "noopener noreferrer");
		}
	});
});

test.describe("zine say-hi guestbook", () => {
	test("thanks the visitor locally and sends nothing over the network", async ({ page }) => {
		await page.goto(`${BASE}#say-hi`);
		await page.waitForLoadState("networkidle");

		// Link prefetches are GETs; sending the form anywhere would need a POST.
		// Vercel Analytics posts page views to /_vercel/, which isn't the form.
		const requests: string[] = [];
		page.on("request", (request) => {
			if (request.method() !== "GET" && !request.url().includes("/_vercel/")) {
				requests.push(`${request.method()} ${request.url()}`);
			}
		});
		const urlBefore = page.url();

		const section = page.locator("#say-hi");
		await expect(section.getByRole("listitem")).toHaveCount(3);

		// Required fields block an empty submit.
		await section.getByRole("button", { name: "Sign it" }).click();
		await expect(section.getByRole("status")).toHaveText("");

		await section.getByLabel("Your name").fill("Ada");
		await section.getByLabel("Message").fill("Big fan of the borders.");
		await section.getByRole("button", { name: "Sign it" }).click();

		await expect(section.getByRole("status")).toContainText("Thanks, Ada!");
		await expect(section.getByLabel("Your name")).toHaveValue("");
		expect(requests).toEqual([]);
		expect(page.url()).toBe(urlBefore);
	});

	test("paints the form and the fridge-door notes in their own colours", async ({ page }) => {
		await page.goto(`${BASE}#say-hi`);

		const section = page.locator("#say-hi");
		const white = "rgb(255, 255, 255)";

		await expect(section.locator("form")).toHaveCSS("background-color", "rgb(255, 214, 10)");
		for (const note of await section.getByRole("listitem").all()) {
			await expect(note).not.toHaveCSS("background-color", white);
		}
	});
});

test.describe("zine keyboard access", () => {
	test("tab reaches the nav, social links and every form field, with a visible focus ring", async ({ page }) => {
		await page.goto(BASE);

		const wanted = new Set([
			"link:Blog",
			"link:Follow on X",
			"link:Connect on LinkedIn",
			"link:Code on GitHub",
			"input:zine-guest-name",
			"textarea:zine-guest-message",
			"button:Sign it",
		]);
		const reached = new Set<string>();
		const unringed: string[] = [];

		for (let presses = 0; presses < 80 && reached.size < wanted.size; presses++) {
			await page.keyboard.press("Tab");
			const focused = await page.evaluate(() => {
				const el = document.activeElement as HTMLElement | null;
				if (!el || el === document.body) return null;
				const style = getComputedStyle(el);
				const tag = el.tagName.toLowerCase();
				const key = tag === "a" ? `link:${el.textContent?.trim()}` : tag === "button" ? `button:${el.textContent?.trim()}` : `${tag}:${el.id}`;
				return { key, outline: `${style.outlineStyle} ${style.outlineWidth}` };
			});
			if (!focused) continue;
			if (focused.outline !== "solid 4px") unringed.push(`${focused.key} (${focused.outline})`);
			if (wanted.has(focused.key)) reached.add(focused.key);
		}

		expect([...wanted].filter((key) => !reached.has(key))).toEqual([]);
		expect(unringed).toEqual([]);
	});
});

test.describe("zine routes render cleanly", () => {
	for (const route of ROUTES) {
		test(`${route} has no client-side errors`, async ({ page }) => {
			const errors: string[] = [];
			// Vercel Analytics and Speed Insights 404 outside a deployment.
			page.on("console", (message) => {
				const isVercelNoise =
					message.text().includes("/_vercel/") || message.location().url.includes("/_vercel/");
				if (message.type() === "error" && !isVercelNoise) {
					errors.push(`${message.text()} (${message.location().url})`);
				}
			});
			page.on("pageerror", (error) => errors.push(error.message));

			await page.goto(route, { waitUntil: "networkidle" });

			expect(errors).toEqual([]);
		});
	}
});

test.describe("zine on a narrow screen with classic scrollbars", () => {
	// Same setup as home.spec.ts: headless Chromium hides scrollbars, which
	// hides sideways overflow, so this group starts its own browser with them on.
	for (const route of ROUTES) {
		test(`${route} does not scroll sideways`, async ({ playwright, browserName, baseURL }) => {
			const browser = await playwright[browserName].launch({
				ignoreDefaultArgs: ["--hide-scrollbars"],
			});

			try {
				const page = await browser.newPage({ baseURL, viewport: { width: 375, height: 400 } });
				await page.goto(route);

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

				expect(layout.scrollbarWidth).toBeGreaterThan(0);
				expect(layout.scrollWidth).toBeLessThanOrEqual(layout.clientWidth);
				expect(layout.scrollX).toBe(0);
			} finally {
				await browser.close();
			}
		});
	}
});
