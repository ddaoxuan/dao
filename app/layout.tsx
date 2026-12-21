import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { GeistSans } from "geist/font/sans";
import type { Metadata } from "next";

import "./globals.css";

const title = "Dawid Dao Xuan";
const description =
	"Forward Deployed Engineer at Vercel. 5+ years building high-performance e-commerce storefronts with Next.js.";

export const metadata: Metadata = {
	metadataBase: new URL("https://www.daoxuan.dev"),
	title,
	description,
	openGraph: {
		title,
		description,
		url: "/",
		siteName: title,
		type: "website",
	},
	twitter: {
		card: "summary",
		title,
		description,
	},
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="en" className="overflow-x-clip" data-scroll-behavior="smooth">
			<body className={`${GeistSans.className} overflow-x-clip antialiased`}>
				<div className="absolute inset-x-0 top-0 z-[-2] h-screen bg-neutral-950 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.3),rgba(255,255,255,0))]" />
				{children}
				<Analytics />
				<SpeedInsights />
			</body>
		</html>
	);
}
