import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import RootLayout from "./layout";

vi.mock("geist/font/sans", () => ({ GeistSans: { variable: "geist-variable" } }));
vi.mock("@vercel/analytics/next", () => ({ Analytics: () => <i>analytics</i> }));
vi.mock("@vercel/speed-insights/next", () => ({ SpeedInsights: () => <i>speed insights</i> }));

describe("root layout", () => {
	it("is an English document that mounts Analytics and Speed Insights after the page", () => {
		const html = renderToStaticMarkup(
			<RootLayout>
				<main>page</main>
			</RootLayout>,
		);
		expect(html).toBe(
			'<html lang="en" class="geist-variable" data-scroll-behavior="smooth"><head></head><body><main>page</main><i>analytics</i><i>speed insights</i></body></html>',
		);
	});
});
