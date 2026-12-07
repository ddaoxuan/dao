import type { Metadata } from "next";
import type { ReactNode } from "react";

import "./ui.css";
import "./showcase.css";

const title = "Dawid Daoxuan";
const description =
	"Forward Deployed Engineer at Vercel, based in London. 5+ years building e-commerce storefronts with Next.js.";

export const metadata: Metadata = {
	title,
	description,
	// Prototype guard: keep this route out of search until a design is promoted.
	robots: { index: false, follow: false },
	alternates: { canonical: "/prototypes/showcase" },
	openGraph: {
		title,
		description,
		url: "/prototypes/showcase",
		siteName: title,
		type: "profile",
	},
	twitter: { card: "summary_large_image", title, description },
};

export default function ShowcaseLayout({ children }: { children: ReactNode }) {
	// The page owns the .sc wrapper so it can set data-theme from ?palette= before paint.
	return children;
}
