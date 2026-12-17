import { expect, test } from "@playwright/test";

const ROUTE = "/prototypes/showcase";
const PALETTES = ["ink", "moss", "sand", "graphite", "clay"];
const PROJECT_SLUGS = [
	"vercel",
	"virgin-experience-days",
	"earlier",
	"enterprise-commerce",
	"listedai",
	"smakiazjisiemianowice",
	"land-visualizer",
	"places-visited",
];
const NOTE_SLUGS = [
	"what-a-software-factory-is",
	"fixing-core-web-vitals-on-product-pages",
	"caching-a-large-catalogue-with-isr",
	"moving-a-storefront-to-vercel",
];
const PAGES = ["", "/projects", "/about", "/dump"];
const ALL_ROUTES = [
	...PAGES,
	...PROJECT_SLUGS.map((slug) => `/projects/${slug}`),
	...NOTE_SLUGS.map((slug) => `/dump/${slug}`),
];

// His employer does not allow outside offerings, so the site must never read as one.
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

test.describe("showcase home", () => {
	test("renders the name as the only h1, the focus sections in order and the latest dump", async ({ page }) => {
		const errors: string[] = [];
		page.on("pageerror", (error) => errors.push(error.message));
		await page.goto(ROUTE);

		await expect(page).toHaveTitle("Dawid Dao Xuan");
		const h1 = page.getByRole("heading", { level: 1 });
		await expect(h1).toHaveCount(1);
		await expect(h1).toContainText("Dao Xuan");
		await expect(page.getByText("AI agents, software factories, Next.js e-commerce.")).toBeVisible();
		await expect(page.getByRole("heading", { level: 2, name: "AI agents and software factories" })).toBeVisible();
		await expect(page.getByRole("heading", { level: 2, name: "Next.js e-commerce" })).toBeVisible();
		await expect(page.getByRole("heading", { level: 2, name: "SEO, AEO and web performance" })).toBeVisible();
		for (const name of ["SEO", "AEO", "Web performance"]) await expect(page.getByRole("heading", { level: 3, name, exact: false }).first()).toBeVisible();
		// Agents first, then commerce, then the web run.
		const order = await page.locator("#focus h2").allTextContents();
		expect(order.map((t) => t.replace(/\s+/g, " ").trim())).toEqual(["AI agents and software factories", "Next.js e-commerce", "SEO, AEO and web performance"]);
		await expect(page.getByRole("heading", { level: 2, name: "From the dump" })).toBeVisible();
		await expect(page.locator("#dump li")).toHaveCount(4);
		expect(errors).toEqual([]);
	});

	test("describes a Person who knows about AI agents, and stays out of search", async ({ page }) => {
		await page.goto(ROUTE);
		await expect(page.locator('head meta[name="robots"]')).toHaveAttribute("content", /noindex/);
		const ld = await page.locator('script[type="application/ld+json"]').first().textContent();
		const person = JSON.parse(ld ?? "{}");
		expect(person["@type"]).toBe("Person");
		expect(person.knowsAbout).toContain("AI agents");
	});

	test("renders every palette with its own field colour", async ({ page }) => {
		const fields = new Set<string>();
		for (const name of PALETTES) {
			await page.goto(`${ROUTE}?palette=${name}`);
			await expect(page.locator(".sc")).toHaveAttribute("data-theme", name);
			const colours = await page.evaluate(() => ({
				hero: getComputedStyle(document.querySelector(".hero")!).backgroundColor,
				band: getComputedStyle(document.querySelector(".projects")!).backgroundColor,
				about: getComputedStyle(document.querySelector(".about")!).backgroundColor,
			}));
			expect(colours.about).toBe(colours.hero);
			fields.add(`${colours.hero}|${colours.band}`);
		}
		expect(fields.size).toBe(PALETTES.length);
	});

	test("text selection on the field stands out from the field in every palette", async ({ page }) => {
		for (const name of PALETTES) {
			await page.goto(`${ROUTE}?palette=${name}`);
			const colours = await page.evaluate(() => {
				const selection = getComputedStyle(document.querySelector(".hero__name")!, "::selection");
				return {
					field: getComputedStyle(document.querySelector(".hero")!).backgroundColor,
					bg: selection.backgroundColor,
					ink: selection.color,
				};
			});
			expect(colours.bg, `${name} selection background`).not.toBe(colours.field);
			expect(colours.ink, `${name} selection text`).not.toBe(colours.bg);
		}
	});
});

test.describe("showcase navigation", () => {
	test("the nav goes to pages, never to sections, and marks the current page", async ({ page }) => {
		const pages = { "/projects": "Projects", "/about": "About", "/dump": "Dump" } as const;
		for (const [path, label] of Object.entries(pages)) {
			await page.goto(`${ROUTE}${path}`);
			const nav = page.getByRole("navigation", { name: "Site" });
			for (const [target, name] of Object.entries(pages)) {
				const link = nav.getByRole("link", { name, exact: true });
				await expect(link).toHaveAttribute("href", `${ROUTE}${target}`);
				if (name === label) await expect(link).toHaveAttribute("aria-current", "page");
				else await expect(link).not.toHaveAttribute("aria-current", "page");
			}
			const hrefs = await nav.getByRole("link").evaluateAll((links) => links.map((a) => a.getAttribute("href")));
			expect(hrefs.some((h) => h?.includes("#"))).toBe(false);
		}
	});

	test("keeps the palette on internal links", async ({ page }) => {
		await page.goto(`${ROUTE}/projects?palette=moss`);
		await expect(page.getByRole("navigation", { name: "Site" }).getByRole("link", { name: "Dump" })).toHaveAttribute(
			"href",
			`${ROUTE}/dump?palette=moss`,
		);
		await expect(page.locator(".list-row").first()).toHaveAttribute("href", /\?palette=moss$/);
	});

	test("removed routes are gone", async ({ page }) => {
		for (const path of ["/blog", "/uses", "/work/vercel"]) {
			const response = await page.goto(`${ROUTE}${path}`);
			expect(response?.status(), path).toBe(404);
		}
	});
});

test.describe("showcase pages", () => {
	for (const path of ALL_ROUTES) {
		test(`${path || "/"} renders with one h1, no email UI and no banned wording`, async ({ page }) => {
			const response = await page.goto(`${ROUTE}${path}`);
			expect(response?.status()).toBe(200);
			await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
			await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
			await expect(page.getByRole("button", { name: /email/i })).toHaveCount(0);
			const text = await page.locator("body").innerText();
			expect(text).not.toMatch(/\bemail me\b/i);
			for (const pattern of BANNED) expect(text, `banned wording ${pattern}`).not.toMatch(pattern);
			for (const link of await page.locator('a[target="_blank"]').all()) {
				await expect(link).toHaveAttribute("rel", /noopener/);
			}
		});
	}

	test("/projects lists roles and side projects, each linking to its page", async ({ page }) => {
		await page.goto(`${ROUTE}/projects`);
		for (const slug of PROJECT_SLUGS) {
			await expect(page.locator(`a.list-row[href="${ROUTE}/projects/${slug}"]`)).toHaveCount(1);
		}
	});

	test("/about links its timeline to the role pages, with no Elsewhere section", async ({ page }) => {
		await page.goto(`${ROUTE}/about`);
		await expect(page.locator("main").getByRole("link", { name: /Forward Deployed Engineer/ })).toHaveAttribute(
			"href",
			`${ROUTE}/projects/vercel`,
		);
		await expect(page.getByRole("heading", { name: "Elsewhere" })).toHaveCount(0);
		await expect(page.getByText(/Dawid Dao ?Xuan on (X|LinkedIn|GitHub)/)).toHaveCount(0);
		await expect(page.locator("main .mark svg, main .mark .mark__wordmark")).toHaveCount(2);
	});

	test("social links show handles, are named by network, and sit once in the hero and once in the footer", async ({ page }) => {
		await page.goto(ROUTE);
		const handles = { X: "@dawiddaoxuan", GitHub: "ddaoxuan", LinkedIn: "dawid-dao-xuan" } as const;
		for (const [network, handle] of Object.entries(handles)) {
			const links = page.getByRole("link", { name: network, exact: true });
			await expect(links).toHaveCount(2);
			await expect(links.first()).toContainText(handle);
			await expect(links.first()).toHaveAttribute("rel", /noopener/);
		}
		await expect(page.locator(".hero .social")).toHaveCount(1);
		await expect(page.locator(".footer .social")).toHaveCount(1);
		const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').first().textContent()) ?? "{}");
		expect(ld.sameAs).toEqual([
			"https://x.com/dawiddaoxuan",
			"https://github.com/ddaoxuan",
			"https://www.linkedin.com/in/dawid-dao-xuan",
		]);
	});

	test("projects lead with enterprise-commerce, then the startup, then side projects in order", async ({ page }) => {
		await page.goto(`${ROUTE}/projects`);
		await expect(page.getByRole("heading", { level: 2, name: "Open source" })).toBeVisible();
		await expect(page.locator('section[aria-labelledby="startup-head"] a.list-row--featured')).toHaveAttribute("href", /\/projects\/listedai/);
		const side = page.locator('section[aria-labelledby="side-head"] a.list-row');
		const order = await side.evaluateAll((rows) => rows.map((a) => a.getAttribute("href")?.split("/").pop()));
		expect(order).toEqual(["smakiazjisiemianowice", "land-visualizer", "places-visited"]);
		await expect(page.getByText(/^Side project$/)).toHaveCount(0);
		await page.goto(ROUTE);
		await expect(page.locator(".featured")).toHaveCount(2);
		await expect(page.locator(".featured").nth(0)).toContainText("enterprise-commerce");
		await expect(page.locator(".featured").nth(1)).toContainText("ListedAI");
		await expect(page.locator(".featured").nth(1)).toContainText("Startup, exited");
		await expect(page.locator(".side__tile")).toHaveCount(3);
	});

	test("enterprise-commerce shows only its stars, linking to the repo", async ({ page }) => {
		const repo = "https://github.com/Blazity/enterprise-commerce";
		await page.goto(ROUTE);
		for (const scope of ["#focus", ".featured"]) {
			const badge = page.locator(scope).first().getByRole("link", { name: /^708 stars on GitHub/ });
			await expect(badge).toHaveAttribute("href", repo);
			await expect(badge).toHaveAttribute("target", "_blank");
		}
		await expect(page.locator("main")).not.toContainText("commits");
		await expect(page.locator("main")).not.toContainText("My commits");
		await expect(page.locator(".featured").nth(1).locator(".stars")).toHaveCount(0);

		await page.goto(`${ROUTE}/projects`);
		await expect(page.locator('section[aria-labelledby="oss-head"] .stars')).toHaveAccessibleName("708 stars on GitHub");
		await expect(page.locator("main")).not.toContainText("My commits");
		await expect(page.locator('section[aria-labelledby="startup-head"] .list-row__facts')).toHaveCount(0);

		await page.goto(`${ROUTE}/projects/enterprise-commerce`);
		await expect(page.locator(".article__meta").getByRole("link", { name: /^708 stars on GitHub/ })).toHaveAttribute("href", repo);
		await expect(page.locator(".article__meta")).not.toContainText("commits");
	});

	test("ListedAI has a project page labelled Startup, exited", async ({ page }) => {
		await page.goto(`${ROUTE}/projects/listedai`);
		await expect(page.getByRole("heading", { level: 1 })).toContainText("ListedAI");
		await expect(page.locator(".article__meta")).toContainText("Startup, exited");
		await expect(page.locator(".article__meta")).toContainText("Listings: 5,618");
		await expect(page.locator(".article__link")).toHaveAttribute("href", "https://www.listedai.co/");
	});

	test("the Vercel role page links the published post", async ({ page }) => {
		await page.goto(`${ROUTE}/projects/vercel`);
		await expect(page.locator(".article__note").getByRole("link")).toHaveAttribute(
			"href",
			"https://vercel.com/kb/fde/speed-insights-behind-reverse-proxy",
		);
		await expect(page.locator(".article__mark svg")).toHaveCount(1);
	});

	test("?built= switches the projects layout, and every layout links all five projects", async ({ page }) => {
		const roots = { "": ".wall", "?built=1": ".listing", "?built=2": ".wall", "?built=3": ".poster", "?built=0": ".side__grid" };
		for (const [query, root] of Object.entries(roots)) {
			await page.goto(`${ROUTE}${query}`);
			await expect(page.locator(root)).toHaveCount(1);
			for (const slug of ["enterprise-commerce", "listedai", "smakiazjisiemianowice", "land-visualizer", "places-visited"]) {
				await expect(page.locator(`.projects a[href^="${ROUTE}/projects/${slug}"]`)).toHaveCount(1);
			}
		}
	});

	test("the list layout shows the screen of the row under the pointer", async ({ page }) => {
		await page.goto(`${ROUTE}?built=1`);
		const slides = page.locator(".listing__slide");
		await expect(slides.nth(0)).toHaveAttribute("data-active", "");
		await page.locator(".listing__row").nth(2).hover();
		await expect(slides.nth(2)).toHaveAttribute("data-active", "");
		await expect(slides.nth(0)).not.toHaveAttribute("data-active", "");
	});

	test("the footer's preview options change one param and keep the rest", async ({ page }) => {
		await page.goto(`${ROUTE}?palette=moss&glyph=2`);
		const options = page.getByRole("navigation", { name: "Preview options" });
		await options.getByRole("link", { name: "3 poster" }).click();
		await expect(page).toHaveURL(/\?palette=moss&glyph=2&built=3#projects$/);
		await expect(page.locator(".poster")).toHaveCount(1);
		await expect(options.getByRole("link", { name: "3 poster" })).toHaveAttribute("aria-current", "true");
	});

	test("llms.txt lists the work, projects and the published post", async ({ request }) => {
		const response = await request.get(`${ROUTE}/llms.txt`);
		expect(response.status()).toBe(200);
		const text = await response.text();
		for (const needle of ["# Dawid Dao Xuan", "ListedAI", "enterprise-commerce", "speed-insights-behind-reverse-proxy"]) {
			expect(text).toContain(needle);
		}
	});

	test("project pages have no Stack or Links section, one small live link near the title", async ({ page }) => {
		await page.goto(`${ROUTE}/projects/smakiazjisiemianowice`);
		await expect(page.getByRole("heading", { name: /^Stack/ })).toHaveCount(0);
		await expect(page.getByRole("heading", { name: /^Links/ })).toHaveCount(0);
		await expect(page.locator(".article__link")).toHaveAttribute("href", "https://smakiazjisiemianowice.pl/");
		await expect(page.getByRole("tab")).toHaveCount(0);
		const pair = page.locator(".article-figure-pair");
		await expect(pair.locator("img")).toHaveCount(2);
		await expect(pair.locator(".article-frame--phone img")).toBeVisible();
		await expect(pair.locator(".article-frame--phone img")).toHaveAttribute("alt", /phone/);
	});

	test("/dump reads short entries inline and links the longer ones", async ({ page }) => {
		await page.goto(`${ROUTE}/dump`);
		await expect(page.locator(".pagehead__lead")).toContainText("samples");
		const first = page.locator(".feed-item").first();
		await expect(first.getByRole("link")).toHaveAttribute("href", "https://vercel.com/kb/fde/speed-insights-behind-reverse-proxy");
		await expect(first).toContainText("vercel.com");
		for (const slug of NOTE_SLUGS) {
			await expect(page.locator(`a[href="${ROUTE}/dump/${slug}"]`).first()).toBeVisible();
		}
		await expect(page.locator(".feed-item .prose-code")).not.toHaveCount(0);
	});

	test("copying a snippet shows a toast", async ({ page, context }) => {
		await context.grantPermissions(["clipboard-read", "clipboard-write"]);
		await page.goto(`${ROUTE}/dump`);
		await page.locator(".feed-item .prose-copy").first().click();
		await expect(page.getByText("Code copied")).toBeVisible();
	});
});

test.describe("long-form scrollspy", () => {
	test("the On this page link for the section in view is marked current as you scroll", async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto(`${ROUTE}/dump/what-a-software-factory-is`);
		const toc = page.getByRole("navigation", { name: "On this page" });
		const ids = await page.locator(".prose h2").evaluateAll((hs) => hs.map((h) => h.id));
		expect(ids.length).toBeGreaterThan(1);

		await expect(toc.locator(`a[href="#${ids[0]}"]`)).toHaveAttribute("aria-current", "true");
		for (const id of ids.slice(1)) {
			await page.evaluate((target) => {
				document.getElementById(target)!.scrollIntoView({ block: "start", behavior: "instant" });
				window.scrollBy({ top: 40, behavior: "instant" });
			}, id);
			await expect(toc.locator(`a[href="#${id}"]`)).toHaveAttribute("aria-current", "true");
			await expect(toc.locator("a[aria-current]")).toHaveCount(1);
		}
	});

	test("project pages carry the same scrollspy index, as working anchors", async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto(`${ROUTE}/projects/smakiazjisiemianowice`);
		const toc = page.getByRole("navigation", { name: "On this page" });
		for (const target of await toc.getByRole("link").evaluateAll((links) => links.map((a) => a.getAttribute("href")))) {
			await expect(page.locator(target!)).toHaveCount(1);
		}
		await page.evaluate(() => {
			document.getElementById("impact")!.scrollIntoView({ block: "start", behavior: "instant" });
			window.scrollBy({ top: 20, behavior: "instant" });
		});
		await expect(toc.locator('a[href="#impact"]')).toHaveAttribute("aria-current", "true");
	});
});

test.describe("narrow screens", () => {
	for (const path of ALL_ROUTES) {
		test(`${path || "/"} does not scroll sideways at 375px`, async ({ page }) => {
			await page.setViewportSize({ width: 375, height: 700 });
			await page.goto(`${ROUTE}${path}`);
			const layout = await page.evaluate(() => ({
				scrollWidth: document.documentElement.scrollWidth,
				clientWidth: document.documentElement.clientWidth,
			}));
			expect(layout.scrollWidth).toBeLessThanOrEqual(layout.clientWidth);
		});
	}

	test("home does not scroll sideways at 375px with classic scrollbars", async ({ playwright, browserName, baseURL }) => {
		const browser = await playwright[browserName].launch({ ignoreDefaultArgs: ["--hide-scrollbars"] });
		try {
			const page = await browser.newPage({ baseURL, viewport: { width: 375, height: 700 } });
			await page.goto(ROUTE);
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

test.describe("defaults", () => {
	test("a bare URL gets the pager frame, the conveyor glyph and graphite", async ({ page }) => {
		await page.goto(ROUTE);
		await expect(page.locator(".sc")).toHaveAttribute("data-frame", "3");
		await expect(page.locator(".sc")).toHaveAttribute("data-theme", "graphite");
		await expect(page.locator(".frame-band").first()).toBeAttached();
		await page.setViewportSize({ width: 1440, height: 900 });
		await expect(page.locator("#focus .focus__stick")).toHaveAttribute("data-glyph", "4");
	});

	test("params still override the defaults, and ?frame=0 is no frame", async ({ page }) => {
		await page.goto(`${ROUTE}?frame=1&palette=moss&glyph=2`);
		await expect(page.locator(".sc")).toHaveAttribute("data-frame", "1");
		await expect(page.locator(".sc")).toHaveAttribute("data-theme", "moss");
		await page.setViewportSize({ width: 1440, height: 900 });
		await expect(page.locator("#focus .focus__stick")).toHaveAttribute("data-glyph", "2");
		await page.goto(`${ROUTE}?frame=0`);
		await expect(page.locator(".sc")).not.toHaveAttribute("data-frame");
		await expect(page.locator(".frame-band")).toHaveCount(0);
		await expect(page.getByRole("navigation", { name: "Site" }).getByRole("link", { name: "Projects", exact: true })).toHaveAttribute(
			"href",
			`${ROUTE}/projects?frame=0`,
		);
	});

	test("the pillars param is gone: it changes nothing", async ({ page }) => {
		await page.goto(`${ROUTE}?pillars=3`);
		await expect(page.locator("#focus h2").first()).toHaveText("AI agents and software factories");
		await expect(page.locator(".palettes a").filter({ hasText: "moss" })).toHaveAttribute("href", `${ROUTE}?palette=moss`);
	});

	test("the focus sections do not scroll sideways at 375px", async ({ page }) => {
		await page.setViewportSize({ width: 375, height: 700 });
		await page.goto(ROUTE);
		await page.locator("#focus").scrollIntoViewIfNeeded();
		const widths = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
		expect(widths[0]).toBeLessThanOrEqual(widths[1]);
	});
});

test.describe("frame and agent touches", () => {
	test("?frame=1 sets data-frame and internal links keep it", async ({ page }) => {
		for (const path of ["", "/projects", "/dump/what-a-software-factory-is"]) {
			await page.goto(`${ROUTE}${path}?frame=1&palette=moss`);
			await expect(page.locator(".sc")).toHaveAttribute("data-frame", "1");
			const nav = page.getByRole("navigation", { name: "Site" });
			for (const [name, target] of [
				["Projects", "/projects"],
				["About", "/about"],
				["Dump", "/dump"],
			]) {
				await expect(nav.getByRole("link", { name, exact: true })).toHaveAttribute(
					"href",
					`${ROUTE}${target}?palette=moss&frame=1`,
				);
			}
			await expect(page.locator(".palettes a").filter({ hasText: "sand" })).toHaveAttribute("href", /palette=sand.*frame=1/);
		}
		await page.goto(`${ROUTE}/projects?frame=1`);
		await expect(page.locator(".list-row").first()).toHaveAttribute("href", /\?frame=1$/);
	});

	test("the palette switcher keeps hero and frame together", async ({ page }) => {
		await page.goto(`${ROUTE}?hero=2&frame=1`);
		await expect(page.locator(".palettes a").filter({ hasText: "moss" })).toHaveAttribute("href", `${ROUTE}?palette=moss&hero=2&frame=1`);
	});

	test("without ?frame the default frame is on and links stay clean", async ({ page }) => {
		await page.goto(`${ROUTE}/projects`);
		await expect(page.locator(".sc")).toHaveAttribute("data-frame", "3");
		const hrefs = await page
			.locator('a[href^="/prototypes/showcase"]:not(.preview-options a)')
			.evaluateAll((links) => links.map((a) => a.getAttribute("href")));
		expect(hrefs.some((h) => h?.includes("frame"))).toBe(false);
	});

	for (const frame of [false, true]) {
		for (const path of ["", "/projects", "/projects/smakiazjisiemianowice", "/about", "/dump", "/dump/what-a-software-factory-is"]) {
			test(`${path || "/"}${frame ? " (frame)" : ""} copies itself as Markdown`, async ({ page, context }) => {
				await context.grantPermissions(["clipboard-read", "clipboard-write"]);
				await page.goto(`${ROUTE}${path}${frame ? "?frame=1" : ""}`);
				const h1 = ((await page.getByRole("heading", { level: 1 }).textContent()) ?? "").replace(/\s+/g, " ").trim();
				await page.getByRole("button", { name: "Copy as Markdown" }).click();
				await expect(page.getByText("Copied as Markdown", { exact: true })).toBeVisible();
				const markdown = await page.evaluate(() => navigator.clipboard.readText());
				expect(markdown.length).toBeGreaterThan(100);
				expect(markdown.startsWith("# ")).toBe(true);
				expect(markdown.replace(/\s+/g, " ")).toContain(h1);
			});
		}
	}

	test("the footer points agents at llms.txt", async ({ page }) => {
		for (const path of ["", "/dump"]) {
			await page.goto(`${ROUTE}${path}`);
			const footer = page.locator("footer");
			await expect(footer).toContainText("For AI agents: /llms.txt");
			await expect(footer.getByRole("link", { name: "/llms.txt" })).toHaveAttribute("href", `${ROUTE}/llms.txt`);
		}
	});

	test("the frame does not scroll sideways at 375px", async ({ page }) => {
		await page.setViewportSize({ width: 375, height: 700 });
		for (const path of ["", "/projects", "/projects/smakiazjisiemianowice", "/about", "/dump"]) {
			await page.goto(`${ROUTE}${path}?frame=1`);
			const widths = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
			expect(widths[0], path).toBeLessThanOrEqual(widths[1]);
		}
	});
});

test.describe("showcase hover and footer", () => {
	test("hover=1 tints links to the accent: no fill, no underline change, no dots", async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto(`${ROUTE}?hover=1`);
		const nav = page.locator(".site-nav [data-slot='navigation-menu-link']:not([data-current])").first();
		const copy = page.locator(".copy-md").first();
		const row = page.locator("#dump .list-row").first();
		for (const [hover, target] of [[nav, nav], [copy, copy], [row, row.locator(".list-row__title")]]) {
			await hover.scrollIntoViewIfNeeded();
			const look = () =>
				target.evaluate((el) => {
					const cs = getComputedStyle(el);
					return { color: cs.color, bg: cs.backgroundColor, image: cs.backgroundImage, line: cs.textDecorationLine };
				});
			const rest = await look();
			await hover.hover();
			await expect.poll(async () => (await look()).color).not.toBe(rest.color);
			const hovered = await look();
			expect(hovered.bg).toBe(rest.bg);
			expect(hovered.image).toBe("none");
			expect(hovered.line).toBe(rest.line);
		}
	});

	test("by default hover draws a dotted rule under the link", async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto(ROUTE);
		const nav = page.locator(".site-nav [data-slot='navigation-menu-link']:not([data-current])").first();
		const size = () => nav.evaluate((el) => getComputedStyle(el).backgroundSize);
		expect(await size()).toMatch(/^0(%|px) /);
		await nav.hover();
		await expect.poll(size).toMatch(/^\d+(\.\d+)?px 1\.5px$|^100% 1\.5px$/);
	});

	test("the footer carries the name alone", async ({ page }) => {
		await page.goto(ROUTE);
		await expect(page.locator(".footer__name")).toHaveText("Dawid Dao Xuan");
		await expect(page.locator("footer")).not.toContainText("London");
	});

	test("a role's company is one link with its mark, opening in a new tab", async ({ page }) => {
		await page.goto(`${ROUTE}/projects/vercel`);
		const company = page.locator(".article__company");
		await expect(company).toHaveText("Vercel");
		await expect(company).toHaveAttribute("target", "_blank");
		await expect(company).toHaveAttribute("rel", "noopener noreferrer");
		await expect(company.locator(".mark")).toHaveCount(1);
		await expect(page.getByRole("link", { name: "vercel.com", exact: true })).toHaveCount(0);
	});
});
