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
