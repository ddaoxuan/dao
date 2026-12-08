import { GeistSans } from "geist/font/sans";
import type { Metadata } from "next";
import type { ReactNode } from "react";

import { modeScript } from "./_components/mode";
import "./bento.css";

export const metadata: Metadata = {
	// Prototype guard: keep this route out of search until a design is promoted to the root.
	robots: { index: false, follow: false },
};

export default function BentoLayout({ children }: { children: ReactNode }) {
	return (
		<div className={`bn ${GeistSans.variable}`}>
			<script dangerouslySetInnerHTML={{ __html: modeScript }} />
			{children}
		</div>
	);
}
