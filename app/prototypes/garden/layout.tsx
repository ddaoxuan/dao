import type { Metadata } from "next";
import { Caveat, JetBrains_Mono, Newsreader } from "next/font/google";
import Link from "next/link";

import { BASE } from "./_content";
import { Nav } from "./_components/Nav";
import "./garden.css";

const serif = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--g-serif" });
const hand = Caveat({ subsets: ["latin"], variable: "--g-hand" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--g-mono" });

export const metadata: Metadata = {
	title: { template: "%s · Dawid's garden", default: "Dawid's garden" },
	description: "Essays, notes and books from Dawid Dao Xuan, a forward deployed engineer at Vercel.",
};

// The root layout paints a dark gradient behind every page. .g-root is an opaque,
// full-height stacking context that covers it (see garden.css).
export default function GardenLayout({ children }: { children: React.ReactNode }) {
	return (
		<div className={`${serif.variable} ${hand.variable} ${mono.variable} g-root`}>
			<a href="#main" className="g-skip">
				Skip to content
			</a>
			<header className="mx-auto w-full max-w-[56rem] px-4 pt-8 pb-6 sm:px-6 sm:pt-12">
				<div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
					<Link href={BASE} className="g-hand g-plain text-[1.9rem] leading-none">
						Dawid&apos;s garden
					</Link>
					<Nav />
				</div>
			</header>
			<main id="main" tabIndex={-1} className="g-main mx-auto w-full max-w-[56rem] flex-1 px-4 pb-20 sm:px-6">
				{children}
			</main>
			<footer className="g-rule g-muted mx-auto w-full max-w-[56rem] border-t border-dashed px-4 py-8 text-[0.95rem] sm:px-6">
				<p>
					A prototype of daoxuan.dev, kept like a notebook. <span className="g-hand text-xl">Tended by hand.</span>
				</p>
			</footer>
		</div>
	);
}
