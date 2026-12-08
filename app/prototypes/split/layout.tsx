import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import type { Metadata } from "next";
import type { ReactNode } from "react";

import commerceShot from "./_images/commerce-desktop.jpg";
import { PATH, person, SITE_URL } from "./_data";
import "./split.css";

const description = person.line;

export const metadata: Metadata = {
	metadataBase: new URL(SITE_URL),
	title: person.name,
	description,
	alternates: { canonical: PATH },
	// Prototype guard: keep this route out of search until a design is promoted.
	robots: { index: false, follow: true },
	openGraph: {
		title: person.name,
		description,
		url: PATH,
		siteName: person.name,
		type: "profile",
		images: [{ url: commerceShot.src, width: commerceShot.width, height: commerceShot.height }],
	},
	twitter: { card: "summary_large_image", title: person.name, description },
};

export default function SplitLayout({ children }: { children: ReactNode }) {
	return <div className={`sp ${GeistSans.variable} ${GeistMono.variable}`}>{children}</div>;
}
