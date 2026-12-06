import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import ZineHome from "./page";

const SOCIAL_HREFS = [
	"https://go.daoxuan.dev/x?utm_source=website",
	"https://go.daoxuan.dev/linkedin?utm_source=website",
	"https://go.daoxuan.dev/github?utm_source=website",
];

describe("Zine home", () => {
	it("introduces Dawid with the current role", () => {
		render(<ZineHome />);

		expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/Dawid/);
		expect(screen.getByText(/Forward Deployed Engineer at Vercel/)).toHaveTextContent(
			/5\+ years building high-performance e-commerce storefronts with Next\.js/,
		);
	});

	it("links to exactly the three social profiles, opened safely", () => {
		render(<ZineHome />);

		const elsewhere = screen.getByRole("list", { name: "Elsewhere" });
		const links = within(elsewhere).getAllByRole("link");

		expect(links.map((link) => link.getAttribute("href"))).toEqual(SOCIAL_HREFS);
		for (const link of links) {
			expect(link).toHaveAttribute("target", "_blank");
			expect(link).toHaveAttribute("rel", "noopener noreferrer");
		}
	});

	it("opens every new-tab link with noopener and noreferrer", () => {
		render(<ZineHome />);

		const newTabLinks = screen
			.getAllByRole("link")
			.filter((link) => link.getAttribute("target") === "_blank");

		expect(newTabLinks.length).toBeGreaterThan(3);
		for (const link of newTabLinks) {
			expect(link.getAttribute("rel")).toMatch(/noopener/);
			expect(link.getAttribute("rel")).toMatch(/noreferrer/);
		}
	});

	it("has blog, projects and say-hi sections and links into the blog", () => {
		render(<ZineHome />);

		for (const name of ["Blog", "Projects", "Say hi"]) {
			expect(screen.getByRole("heading", { level: 2, name })).toBeInTheDocument();
		}
		expect(screen.getByRole("link", { name: /All posts/ })).toHaveAttribute(
			"href",
			"/prototypes/zine/blog",
		);
	});

	it("places Dawid in London", () => {
		render(<ZineHome />);

		expect(screen.getByText("London, UK")).toBeInTheDocument();
	});
});
