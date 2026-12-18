import type { Metadata } from "next";
import type { ReactNode } from "react";

import "./ui.css";
import "./showcase.css";
import "./lists.css";
import "./_article/article.css";
import "./frame.css";

import { SITE_METADATA } from "./_lib/metadata";

// The base URL, title template, authorship and robots for every page. Whether search engines may index
// the showcase is the INDEXED switch in _lib/site.ts. Each page adds its own metadata with pageMetadata().
export const metadata: Metadata = SITE_METADATA;

export default function ShowcaseLayout({ children }: { children: ReactNode }) {
	return children;
}
