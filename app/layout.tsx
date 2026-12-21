import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { GeistSans } from "geist/font/sans";
import type { Metadata } from "next";
import type { ReactNode } from "react";

import "./ui.css";
import "./showcase.css";
import "./lists.css";
import "./_article/article.css";
import "./frame.css";

import { SITE_METADATA } from "./_lib/metadata";

export const metadata: Metadata = SITE_METADATA;

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
	return (
		<html lang="en" className={GeistSans.variable} data-scroll-behavior="smooth">
			<body>
				{children}
				<Analytics />
				<SpeedInsights />
			</body>
		</html>
	);
}
