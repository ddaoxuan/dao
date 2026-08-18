import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { GeistSans } from "geist/font/sans";
import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
	title: "Dawid Dao Xuan",
	description:
		"Senior software engineer specializing in high-performance, enterprise-scale e-commerce storefronts built with Next.js.",
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="en" className="overflow-x-clip">
			<body className={`${GeistSans.className} overflow-x-clip antialiased`}>
				<div className="absolute inset-x-0 top-0 z-[-2] h-screen bg-neutral-950 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.3),rgba(255,255,255,0))]" />
				{children}
				<Analytics />
				<SpeedInsights />
			</body>
		</html>
	);
}
