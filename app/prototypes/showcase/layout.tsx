import type { Metadata } from "next";
import type { ReactNode } from "react";

import "./ui.css";
import "./showcase.css";
import "./lists.css";
import "./_built/built.css";
import "./_article/article.css";
import "./frame.css";
import "./_frames/frame-2.css";
import "./_frames/frame-3.css";
import "./_frames/frame-4.css";
import "./_frames/frame-5.css";
import "./_frames/frame-6.css";

const title = "Dawid Dao Xuan";
const description =
	"Forward Deployed Engineer at Vercel, based in London. AI agents, software factories, Next.js e-commerce.";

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
