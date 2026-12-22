import { expect, test } from "@playwright/test";

const PROJECT_SLUGS = [
	"vercel",
	"virgin-experience-days",
	"devzone",
	"enterprise-commerce",
	"listedai",
	"smaki-azji",
	"land-visualizer",
	"places-visited",
];
const PAGES = ["", "/projects", "/about", "/dump"];
const ALL_ROUTES = [...PAGES, ...PROJECT_SLUGS.map((slug) => `/projects/${slug}`)];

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

test.describe("home", () => {
	test("renders the name as the only h1, the focus sections in order and the latest dump", async ({ page }) => {
		const errors: string[] = [];
		page.on("pageerror", (error) => errors.push(error.message));
		await page.goto("/");

		await expect(page).toHaveTitle("Dawid Dao Xuan · Forward Deployed Engineer at Vercel");
		const h1 = page.getByRole("heading", { level: 1 });
		await expect(h1).toHaveCount(1);
		await expect(h1).toContainText("Dao Xuan");
		await expect(page.getByText("AI agents, software factories, Next.js e-commerce.")).toBeVisible();
		await expect(page.getByRole("heading", { level: 2, name: "AI agents and software factories" })).toBeVisible();
		await expect(page.getByRole("heading", { level: 2, name: "Next.js e-commerce" })).toBeVisible();
		await expect(page.getByRole("heading", { level: 2, name: "SEO, AEO and web performance" })).toBeVisible();
		for (const name of ["SEO", "AEO", "Web performance"])
			await expect(page.getByRole("heading", { level: 3, name, exact: false }).first()).toBeVisible();
		// Agents first, then commerce, then the web run.
		const order = await page.locator("#focus h2").allTextContents();
		expect(order.map((t) => t.replace(/\s+/g, " ").trim())).toEqual([
			"AI agents and software factories",
			"Next.js e-commerce",
			"SEO, AEO and web performance",
		]);
		await expect(page.getByRole("heading", { level: 2, name: "From the dump" })).toBeVisible();
		await expect(page.locator("#dump .latest__head p")).not.toContainText(/sample/i);
		await expect(page.locator("#dump .latest__head p")).toContainText(
			"The first, Speed Insights behind a reverse proxy, is on vercel.com.",
		);
		await expect(page.locator("#dump li")).toHaveCount(1);
		await expect(page.locator("#dump li a")).toHaveAttribute(
			"href",
			"https://vercel.com/kb/fde/speed-insights-behind-reverse-proxy",
		);
		await expect(page.locator("#focus").getByRole("link", { name: "The work at Vercel" })).toBeVisible();
		await expect(page.locator("#focus").getByRole("link", { name: "What a software factory is" })).toHaveCount(0);
		expect(errors).toEqual([]);
	});

	test("renders without client-side errors", async ({ page }) => {
		const errors: string[] = [];
		const isDeploymentOnlyNoise = (message: { text(): string; location(): { url: string } }) =>
			message.text().includes("/_vercel/") || message.location().url.includes("/_vercel/");
		page.on("console", (message) => {
			if (message.type() === "error" && !isDeploymentOnlyNoise(message))
				errors.push(`${message.text()} (${message.location().url})`);
		});
		page.on("pageerror", (error) => errors.push(error.message));
		await page.goto("/", { waitUntil: "networkidle" });
		expect(errors).toEqual([]);
	});

	test("home focus commerce, web topics and About carry their own copy and link patterns", async ({ page }) => {
		await page.goto("/");
		const commerce = page.locator('#focus section[data-topic="bag"]');
		await expect(commerce.locator(".focus__lead")).toHaveText(
			"I spent five years moving Virgin Experience Days’ storefronts from .NET and PHP to Next.js. I was also a core contributor to Blazity’s open-source enterprise-commerce.",
		);
		await expect(page.locator("#focus")).not.toContainText(
			"An open-source Next.js storefront with Shopify and Algolia.",
		);
		const vedButton = commerce.locator(".focus__actions a.button");
		await expect(vedButton).toHaveCount(1);
		await expect(vedButton).toHaveText("The work at Virgin Experience Days");
		await expect(vedButton).toHaveAttribute("href", "/projects/virgin-experience-days");
		const ossLink = commerce.locator(".focus__actions a.textlink");
		await expect(ossLink).toHaveCount(1);
		await expect(ossLink).toHaveText("enterprise-commerce");
		await expect(ossLink).toHaveAttribute("href", "/projects/enterprise-commerce");
		await expect(commerce.locator(".focus__actions a.stars")).toHaveAttribute(
			"href",
			"https://github.com/Blazity/enterprise-commerce",
		);

		const webRun = page.locator("#focus .focus__run");
		await expect(webRun).toContainText(
			"At Virgin Experience Days the site reached #1 on Google for “spa days” for the first time. Every page on this site carries JSON-LD structured data and its own Open Graph image.",
		);
		await expect(webRun).toContainText(
			"At Virgin Experience Days the US storefront got faster and its pages smaller. At Vercel I wrote up how to run Speed Insights behind a reverse proxy.",
		);
		await expect(page.locator("#about .about__body > p").first()).toHaveText(
			"Before Vercel I was at Virgin Experience Days, first as a frontend developer and then as a senior developer. Before that I built React front ends at Devzone, and websites for local businesses on my own.",
		);
	});

	test("describes a Person who knows about AI agents, and is open to search", async ({ page }) => {
		await page.goto("/");
		await expect(page.locator('head meta[name="robots"]')).toHaveAttribute("content", /^index, follow/);
		const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').first().textContent()) ?? "{}");
		const person = ld["@graph"].find((node: { "@type": string }) => node["@type"] === "Person");
		expect(person.knowsAbout).toContain("AI agents");
	});

	test("the field and the night band keep the graphite colours", async ({ page }) => {
		await page.goto("/");
		const [hero, about, band] = await page.evaluate(() =>
			[".hero", ".about", ".projects"].map((s) => getComputedStyle(document.querySelector(s)!).backgroundColor),
		);
		expect(about).toBe(hero);
		expect(band).not.toBe(hero);
	});

	test("text selection on the field stands out from the field", async ({ page }) => {
		await page.goto("/");
		const colours = await page.evaluate(() => {
			const selection = getComputedStyle(document.querySelector(".hero__name")!, "::selection");
			return {
				field: getComputedStyle(document.querySelector(".hero")!).backgroundColor,
				bg: selection.backgroundColor,
				ink: selection.color,
			};
		});
		expect(colours.bg).not.toBe(colours.field);
		expect(colours.ink).not.toBe(colours.bg);
	});
});

test.describe("navigation", () => {
	test("the nav goes to pages, never to sections, and marks the current page", async ({ page }) => {
		const pages = { "/projects": "Projects", "/about": "About", "/dump": "Dump" } as const;
		for (const [path, label] of Object.entries(pages)) {
			await page.goto(path || "/");
			const nav = page.getByRole("navigation", { name: "Site" });
			await expect(nav.getByRole("link", { name: "Dawid Dao Xuan" })).toHaveAttribute("href", "/");
			for (const [target, name] of Object.entries(pages)) {
				const link = nav.getByRole("link", { name, exact: true });
				await expect(link).toHaveAttribute("href", target);
				if (name === label) await expect(link).toHaveAttribute("aria-current", "page");
				else await expect(link).not.toHaveAttribute("aria-current", "page");
			}
			const hrefs = await nav.getByRole("link").evaluateAll((links) => links.map((a) => a.getAttribute("href")));
			expect(hrefs.some((h) => h?.includes("#"))).toBe(false);
		}
	});

	test("removed routes are gone", async ({ page }) => {
		for (const path of ["/blog", "/uses", "/work/vercel", "/dump/what-a-software-factory-is"]) {
			const response = await page.goto(path || "/");
			expect(response?.status(), path).toBe(404);
		}
	});
});

test.describe("pages", () => {
	for (const path of ALL_ROUTES) {
		test(`${path || "/"} renders with one h1, no email UI and no banned wording`, async ({ page }) => {
			const response = await page.goto(path || "/");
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
		await page.goto("/projects");
		for (const slug of PROJECT_SLUGS) {
			await expect(page.locator(`a.list-row[href="/projects/${slug}"]`)).toHaveCount(1);
		}
	});

	test("/about links its timeline to the role pages, with no Elsewhere section", async ({ page }) => {
		await page.goto("/about");
		await expect(page.locator("main").getByRole("link", { name: /Forward Deployed Engineer/ })).toHaveAttribute(
			"href",
			"/projects/vercel",
		);
		await expect(page.getByRole("heading", { name: "Elsewhere" })).toHaveCount(0);
		await expect(page.getByText(/Dawid Dao ?Xuan on (X|LinkedIn|GitHub)/)).toHaveCount(0);
		// Vercel once, Virgin Experience Days once for each of its two titles.
		await expect(page.locator("main .mark svg, main .mark .mark__wordmark")).toHaveCount(3);
	});

	test("social links show handles, are named by network, and sit once in the hero and once in the footer", async ({
		page,
	}) => {
		await page.goto("/");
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
		const person = ld["@graph"].find((node: { "@type": string }) => node["@type"] === "Person");
		expect(person.sameAs).toEqual([
			"https://x.com/dawiddaoxuan",
			"https://github.com/ddaoxuan",
			"https://www.linkedin.com/in/dawid-dao-xuan",
		]);
	});

	test("projects lead with enterprise-commerce, then the startup, then side projects in order", async ({ page }) => {
		await page.goto("/projects");
		await expect(page.getByRole("heading", { level: 2, name: "Open source" })).toBeVisible();
		await expect(page.locator('section[aria-labelledby="startup-head"] a.list-row--featured')).toHaveAttribute(
			"href",
			/\/projects\/listedai/,
		);
		const side = page.locator('section[aria-labelledby="side-head"] a.list-row');
		const order = await side.evaluateAll((rows) => rows.map((a) => a.getAttribute("href")?.split("/").pop()));
		expect(order).toEqual(["smaki-azji", "land-visualizer", "places-visited"]);
		await expect(page.getByText(/^Side project$/)).toHaveCount(0);
	});

	test("enterprise-commerce shows only its stars, linking to the repo", async ({ page }) => {
		const repo = "https://github.com/Blazity/enterprise-commerce";
		await page.goto("/");
		for (const scope of ["#focus", "#projects"]) {
			const badge = page
				.locator(scope)
				.first()
				.getByRole("link", { name: /^708 stars on GitHub/ });
			await expect(badge).toHaveAttribute("href", repo);
			await expect(badge).toHaveAttribute("target", "_blank");
		}
		await expect(page.locator("main")).not.toContainText("commits");
		await expect(page.locator("main")).not.toContainText("My commits");

		await page.goto("/projects");
		await expect(page.locator('section[aria-labelledby="oss-head"] .stars')).toHaveAccessibleName(
			"708 stars on GitHub",
		);
		await expect(page.locator("main")).not.toContainText("My commits");
		await expect(page.locator('section[aria-labelledby="startup-head"] .list-row__facts')).toHaveCount(0);

		await page.goto("/projects/enterprise-commerce");
		await expect(page.locator(".article__meta").getByRole("link", { name: /^708 stars on GitHub/ })).toHaveAttribute(
			"href",
			repo,
		);
		await expect(page.locator(".article__meta")).not.toContainText("commits");
	});

	test("ListedAI has a project page labelled Startup, exited", async ({ page }) => {
		await page.goto("/projects/listedai");
		await expect(page.getByRole("heading", { level: 1 })).toContainText("ListedAI");
		await expect(page.locator(".article__meta")).toContainText("Startup, exited");
		await expect(page.locator(".article__meta")).toContainText("Listings: 5,618");
		await expect(page.locator(".article__link")).toHaveAttribute("href", "https://www.listedai.co/");
	});

	test("the Vercel role page links the published post in its own section and shows no note", async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto("/projects/vercel");
		await expect(page.locator(".article__note")).toHaveCount(0);
		await expect(page.locator(".article__mark svg")).toHaveCount(1);

		const headings = await page.locator(".prose h2").evaluateAll((els) => els.map((el) => el.id));
		expect(headings).toEqual(["context", "published"]);

		const toc = page.getByRole("navigation", { name: "On this page" });
		await expect(toc.locator('a[href="#published"]')).toHaveText("Published");

		const publishedHeading = page.locator("h2#published");
		await expect(publishedHeading).toContainText("Published");
		const item = page.locator("#published + ul li").first();
		const link = item.getByRole("link");
		await expect(link).toHaveAttribute("href", "https://vercel.com/kb/fde/speed-insights-behind-reverse-proxy");
		await expect(link).toHaveAttribute("target", "_blank");
		await expect(link).toHaveAttribute("rel", "noopener noreferrer");
		await expect(item.locator(".prose-list__meta")).toHaveText("(FDE Field Notes, vercel.com, 19 November 2026)");
	});

	test("Things I’ve built: three titled projects in order, each linked, with no errors or sideways scroll", async ({
		page,
	}) => {
		const errors: string[] = [];
		page.on("pageerror", (error) => errors.push(error.message));
		for (const width of [1440, 820, 375]) {
			await page.setViewportSize({ width, height: 900 });
			await page.goto("/");
			const projects = page.locator("#projects .built");
			await expect(projects.locator("h3")).toHaveText([/enterprise-\s*commerce/, /ListedAI/, /Smaki Azji/]);
			for (const slug of ["enterprise-commerce", "listedai", "smaki-azji"]) {
				await expect(projects.locator(`a[href^="/projects/${slug}"]`).first()).toBeAttached();
			}
			await expect(projects.locator('a[href*="land-visualizer"]')).toHaveCount(0);
			await expect(projects.locator('a[href*="places-visited"]')).toHaveCount(0);
			await expect(projects.getByText("Startup, exited").first()).toBeVisible();
			await expect(projects.locator("a.stars")).toHaveCount(1);
			await projects.scrollIntoViewIfNeeded();
			const widths = await page.evaluate(() => [
				document.documentElement.scrollWidth,
				document.documentElement.clientWidth,
			]);
			expect(widths[0]).toBeLessThanOrEqual(widths[1]);
		}
		expect(errors).toEqual([]);
	});

	test("the miniatures work: one click fills the bag for good, the directory filters", async ({ page }) => {
		await page.goto("/");
		const built = page.locator("#projects .built");
		const add = built.getByRole("button", { name: "Add to bag" });
		await add.click();
		const added = built.getByRole("button", { name: "In your bag" });
		await expect(added).toHaveAttribute("aria-disabled", "true");
		await expect(built.getByRole("status")).toHaveText("Added to bag");
		await added.click({ force: true });
		await expect(built.getByRole("button", { name: "In your bag" })).toHaveCount(1);
		await expect(built.locator(".built-shop__bag")).not.toContainText(/\d/);

		const marketing = built.getByRole("button", { name: /^Marketing/ });
		await marketing.click();
		await expect(marketing).toHaveAttribute("aria-pressed", "true");
		await expect(built.locator(".built-dir__readout")).toContainText("851 of 5,618 listings");
		await marketing.click();
		await expect(built.locator(".built-dir__readout")).toContainText(/^5,618 listings/);
	});

	test("the category filters are one tab stop, worked with the arrow keys", async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto("/");
		await page.getByRole("button", { name: /^Business/ }).focus();
		await page.keyboard.press("ArrowDown");
		await expect(page.getByRole("button", { name: /^Compliance/ })).toBeFocused();
		await page.keyboard.press("Space");
		await expect(page.getByRole("button", { name: /^Compliance/ })).toHaveAttribute("aria-pressed", "true");
		await expect(page.locator(".built-dir__readout")).toContainText("92 of 5,618 listings");
	});

	test("picking a category never moves the list: on a phone the names keep their place", async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 844 });
		await page.goto("/");
		const filters = page.locator(".built-dir__filters button");
		await filters.first().scrollIntoViewIfNeeded();
		const boxes = () =>
			filters.evaluateAll((els) =>
				els.map((el) => {
					const r = el.getBoundingClientRect();
					return [Math.round(r.x), Math.round(r.y), Math.round(r.width)];
				}),
			);
		const before = await boxes();
		for (const name of ["Software Development & IT", "Education & Information", "Business", "Marketing"]) {
			await page.getByRole("button", { name: new RegExp(`^${name.replace("&", "\\&")}`) }).click();
			expect(await boxes(), name).toEqual(before);
		}
	});

	test("project pages draw the stipple, with no options in the footer and no sideways scroll", async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		const errors: string[] = [];
		page.on("pageerror", (error) => errors.push(error.message));
		for (const path of ["/projects/vercel", "/projects/listedai"]) {
			await page.goto(path || "/");
			await expect(page.locator(".backdrop canvas")).toHaveCount(1);
			await expect(page.getByRole("navigation", { name: "Preview options" })).toHaveCount(0);
			const widths = await page.evaluate(() => [
				document.documentElement.scrollWidth,
				document.documentElement.clientWidth,
			]);
			expect(widths[0]).toBeLessThanOrEqual(widths[1]);
		}
		for (const path of ["", "/projects", "/about", "/dump"]) {
			await page.goto(path || "/");
			await expect(page.locator(".backdrop"), path || "/").toHaveCount(0);
		}
		expect(errors).toEqual([]);
	});

	test("the stipple never moves on its own: left alone, the canvas does not change", async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto("/projects/listedai");
		await page.mouse.move(1, 1);
		const canvas = page.locator(".backdrop canvas");
		await expect(canvas).toHaveCount(1);
		await page.waitForTimeout(600);
		const before = await canvas.evaluate((c) => (c as HTMLCanvasElement).toDataURL());
		await page.waitForTimeout(1500);
		expect(await canvas.evaluate((c) => (c as HTMLCanvasElement).toDataURL())).toBe(before);
	});

	test("phones and small tablets get no background at all: no canvas, nothing running", async ({ page }) => {
		for (const width of [390, 820]) {
			await page.setViewportSize({ width, height: 844 });
			await page.goto("/projects/virgin-experience-days");
			await expect(page.locator(".article__body")).toBeVisible();
			await expect(page.locator(".backdrop"), `${width}`).toHaveCount(0);
		}
		await page.setViewportSize({ width: 1280, height: 844 });
		await expect(page.locator(".backdrop canvas")).toHaveCount(1);
	});

	test("text blocks and rows carry no line numbers", async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		for (const [path, selector] of [
			["/projects/smaki-azji", ".article__body > p"],
			["/projects", ".list > li"],
		]) {
			await page.goto(path || "/");
			const content = await page
				.locator(selector)
				.first()
				.evaluate((el) => getComputedStyle(el, "::before").content);
			expect(content, path).toBe("none");
		}
	});

	test("no family ties and no city anywhere: pages, Markdown, llms.txt and JSON-LD", async ({ page, request }) => {
		for (const path of [
			"/llms.txt",
			"/md",
			"/md/projects",
			"/md/about",
			"/md/projects/vercel",
			"/md/projects/smaki-azji",
			"/md/projects/places-visited",
		]) {
			const text = await (await request.get(path || "/")).text();
			expect(text, path).not.toMatch(/cousin|family|we’ve been|London/i);
		}
		for (const path of ["", "/about", "/projects/vercel"]) {
			await page.goto(path || "/");
			expect(await page.content(), path || "/").not.toContain("London");
		}
	});

	test("home links to all projects, and leaves the graveyard to /projects", async ({ page }) => {
		await page.goto("/");
		const projects = page.locator("#projects");
		await expect(projects.getByRole("link", { name: "All projects" })).toHaveAttribute("href", "/projects");
		await expect(page.getByRole("link", { name: /graveyard/i })).toHaveCount(0);
	});

	test("/projects ends with a graveyard of unshipped things", async ({ page }) => {
		await page.goto("/projects");
		const graveyard = page.getByRole("region", { name: "Graveyard" });
		await expect(graveyard).toBeVisible();
		// The heading only: no line under it.
		await expect(graveyard.locator("p")).toHaveCount(0);
		// Names only: no links, no pages of their own.
		await expect(graveyard.locator(".graveyard li").first()).toHaveText("alcepto");
		await expect(graveyard.locator(".graveyard li")).toHaveCount(5);
		await expect(graveyard.locator("a")).toHaveCount(0);
		const heads = await page.locator(".list-group__title").allTextContents();
		expect(heads.at(-1)).toBe("Graveyard");
	});

	test("llms.txt lists the work, projects and the published post", async ({ request }) => {
		const response = await request.get("/llms.txt");
		expect(response.status()).toBe(200);
		const text = await response.text();
		for (const needle of [
			"# Dawid Dao Xuan",
			"ListedAI",
			"enterprise-commerce",
			"speed-insights-behind-reverse-proxy",
		]) {
			expect(text).toContain(needle);
		}
		expect(text).not.toContain("## Dump");
	});

	test("project pages have no Stack or Links section, one small live link near the title", async ({ page }) => {
		await page.goto("/projects/smaki-azji");
		await expect(page.getByRole("heading", { name: /^Stack/ })).toHaveCount(0);
		await expect(page.getByRole("heading", { name: /^Links/ })).toHaveCount(0);
		await expect(page.locator(".article__link")).toHaveAttribute("href", "https://smakiazjisiemianowice.pl/");
		await expect(page.getByRole("tab")).toHaveCount(0);
		const pair = page.locator(".article-figure-pair");
		await expect(pair.locator("img")).toHaveCount(2);
		await expect(pair.locator(".article-frame--phone img")).toBeVisible();
		await expect(pair.locator(".article-frame--phone img")).toHaveAttribute("alt", /phone/);
	});

	test("/dump shows the published entry linking to vercel.com, with no mention of samples", async ({ page }) => {
		await page.goto("/dump");
		const lead = page.locator(".pagehead__lead");
		await expect(lead).toHaveText(
			"What I work out building on Vercel and Next.js: the fix, the config and why it works. The first, Speed Insights behind a reverse proxy, is on vercel.com.",
		);
		await expect(lead).not.toContainText(/sample/i);
		const items = page.locator(".feed-item");
		await expect(items).toHaveCount(1);
		const first = items.first();
		await expect(first.getByRole("link")).toHaveAttribute(
			"href",
			"https://vercel.com/kb/fde/speed-insights-behind-reverse-proxy",
		);
		await expect(first).toContainText("vercel.com");
		await expect(first.locator(".feed-item__kind")).toHaveText("vercel.com");
		for (const emptyKind of ["TIL", "Link", "Snippet"]) {
			await expect(page.locator("main")).not.toContainText(new RegExp(`\\b${emptyKind}\\b`));
		}
	});
});

test.describe("long-form scrollspy", () => {
	test("the On this page link for the section in view is marked current as you scroll", async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto("/projects/virgin-experience-days");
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
		await page.goto("/projects/smaki-azji");
		const toc = page.getByRole("navigation", { name: "On this page" });
		for (const target of await toc.getByRole("link").evaluateAll((links) => links.map((a) => a.getAttribute("href")))) {
			await expect(page.locator(target!)).toHaveCount(1);
		}
		await page.evaluate(() => {
			document.getElementById("built")!.scrollIntoView({ block: "start", behavior: "instant" });
			window.scrollBy({ top: 20, behavior: "instant" });
		});
		await expect(toc.locator('a[href="#built"]')).toHaveAttribute("aria-current", "true");
	});
});

test.describe("narrow screens", () => {
	for (const path of ALL_ROUTES) {
		test(`${path || "/"} does not scroll sideways at 375px`, async ({ page }) => {
			await page.setViewportSize({ width: 375, height: 700 });
			await page.goto(path || "/");
			const layout = await page.evaluate(() => ({
				scrollWidth: document.documentElement.scrollWidth,
				clientWidth: document.documentElement.clientWidth,
			}));
			expect(layout.scrollWidth).toBeLessThanOrEqual(layout.clientWidth);
		});
	}

	test("home does not scroll sideways at 375px with classic scrollbars", async ({
		playwright,
		browserName,
		baseURL,
	}) => {
		const browser = await playwright[browserName].launch({ ignoreDefaultArgs: ["--hide-scrollbars"] });
		try {
			const page = await browser.newPage({ baseURL, viewport: { width: 375, height: 700 } });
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
			expect(
				layout.scrollbarWidth,
				"No classic scrollbar took layout width, so this test can't see sideways overflow. Run it where scrollbars take width, as CI's Linux runner does.",
			).toBeGreaterThan(0);
			expect(layout.scrollWidth).toBeLessThanOrEqual(layout.clientWidth);
			expect(layout.scrollX).toBe(0);
		} finally {
			await browser.close();
		}
	});
});

test.describe("defaults", () => {
	test("the old prototype params change nothing: the server sends the same page, with no option menus", async ({
		page,
		request,
	}) => {
		const plain = await (await request.get("/")).text();
		const old = await (
			await request.get(`/?palette=moss&hero=2&frame=1&hover=1&built=3&glyph=2&pillars=3&bg=1`)
		).text();
		expect(old).toBe(plain);
		await page.goto("/");
		await expect(page.getByRole("navigation", { name: /Palette|Preview options/ })).toHaveCount(0);
	});

	test("the focus sections do not scroll sideways at 375px", async ({ page }) => {
		await page.setViewportSize({ width: 375, height: 700 });
		await page.goto("/");
		await page.locator("#focus").scrollIntoViewIfNeeded();
		const widths = await page.evaluate(() => [
			document.documentElement.scrollWidth,
			document.documentElement.clientWidth,
		]);
		expect(widths[0]).toBeLessThanOrEqual(widths[1]);
	});
});

test.describe("frame and agent touches", () => {
	test("no page has a Copy as Markdown button; agents get Markdown by asking for it", async ({ page, request }) => {
		for (const path of ["", "/projects", "/projects/vercel", "/about", "/dump"]) {
			await page.goto(path || "/");
			await expect(page.getByRole("button", { name: /markdown/i }), path || "/").toHaveCount(0);
			const response = await request.get(path || "/", { headers: { Accept: "text/markdown" } });
			expect(response.headers()["content-type"], path || "/").toContain("text/markdown");
			expect((await response.text()).startsWith("# "), path || "/").toBe(true);
		}
	});

	test("the footer points agents at llms.txt", async ({ page }) => {
		for (const path of ["", "/dump"]) {
			await page.goto(path || "/");
			const footer = page.locator("footer");
			await expect(footer).toContainText("For AI agents: /llms.txt");
			await expect(footer.getByRole("link", { name: "/llms.txt" })).toHaveAttribute("href", "/llms.txt");
		}
	});

	test("the frame does not scroll sideways at 375px", async ({ page }) => {
		await page.setViewportSize({ width: 375, height: 700 });
		for (const path of ["", "/projects", "/projects/smaki-azji", "/about", "/dump"]) {
			await page.goto(path || "/");
			const widths = await page.evaluate(() => [
				document.documentElement.scrollWidth,
				document.documentElement.clientWidth,
			]);
			expect(widths[0], path).toBeLessThanOrEqual(widths[1]);
		}
	});
});

test.describe("hover and footer", () => {
	test("hover draws a dotted rule under the link", async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto("/");
		const nav = page.locator(".site-nav [data-slot='navigation-menu-link']:not([data-current])").first();
		const size = () => nav.evaluate((el) => getComputedStyle(el).backgroundSize);
		expect(await size()).toMatch(/^0(%|px) /);
		await nav.hover();
		await expect.poll(size).toMatch(/^\d+(\.\d+)?px 1\.5px$|^100% 1\.5px$/);
	});

	test("the footer carries the name alone", async ({ page }) => {
		await page.goto("/");
		await expect(page.locator(".footer__name")).toHaveText("Dawid Dao Xuan");
		await expect(page.locator("footer")).not.toContainText("London");
	});

	test("a role page with two titles lists both, and leaves out sections it has nothing for", async ({ page }) => {
		await page.goto("/projects/virgin-experience-days");
		await expect(page.locator(".article__note")).toContainText("Senior Developer, contract, Jan 2024 – Jul 2026");
		await expect(page.locator(".article__note")).toContainText("Frontend Developer, full-time, Aug 2021 – Jan 2024");
		await page.goto("/projects/vercel");
		await expect(page.getByRole("heading", { name: "Context" })).toBeVisible();
		await expect(page.getByRole("heading", { name: /What I owned|What I built|Impact/ })).toHaveCount(0);
		await expect(page.locator("main")).not.toContainText(/to come/i);
	});

	test("a role's company is one link with its mark, opening in a new tab", async ({ page }) => {
		await page.goto("/projects/vercel");
		const company = page.locator(".article__company");
		await expect(company).toHaveText("Vercel");
		await expect(company).toHaveAttribute("target", "_blank");
		await expect(company).toHaveAttribute("rel", "noopener noreferrer");
		await expect(company.locator(".mark")).toHaveCount(1);
		await expect(page.getByRole("link", { name: "vercel.com", exact: true })).toHaveCount(0);
	});
});
