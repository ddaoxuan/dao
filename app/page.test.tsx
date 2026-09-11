import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import Home from "./page";

describe("Home", () => {
	it("renders the introduction heading", () => {
		render(<Home />);

		expect(
			screen.getByRole("heading", { level: 1, name: /I'm Dawid/i }),
		).toBeInTheDocument();
	});

	it("links out to every social profile", () => {
		render(<Home />);

		const hrefs = screen
			.getAllByRole("link")
			.map((link) => link.getAttribute("href"));

		expect(hrefs).toEqual(
			expect.arrayContaining([
				"https://go.daoxuan.dev/x?utm_source=website",
				"https://go.daoxuan.dev/linkedin?utm_source=website",
				"https://go.daoxuan.dev/github?utm_source=website",
			]),
		);
	});

	it("opens every new-tab link with noopener and noreferrer", () => {
		render(<Home />);

		const newTabLinks = screen
			.getAllByRole("link")
			.filter((link) => link.getAttribute("target") === "_blank");

		expect(newTabLinks.length).toBeGreaterThan(0);

		for (const link of newTabLinks) {
			const rel = link.getAttribute("rel") ?? "";
			expect(rel, `${link.getAttribute("href")} is missing rel tokens`).toMatch(
				/noopener/,
			);
			expect(rel, `${link.getAttribute("href")} is missing rel tokens`).toMatch(
				/noreferrer/,
			);
		}
	});
});
