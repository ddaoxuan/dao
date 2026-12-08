import type { Metadata } from "next";
import { Archivo, Bowlby_One } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";

import { button, colors, display } from "./_components/ui";
import { ZINE_BASE, profile } from "./_data/profile";
import styles from "./zine.module.css";

const displayFont = Bowlby_One({
	weight: "400",
	subsets: ["latin"],
	variable: "--font-zine-display",
	display: "swap",
});

const sansFont = Archivo({
	subsets: ["latin"],
	variable: "--font-zine-sans",
	display: "swap",
});

export const metadata: Metadata = {
	title: {
		default: `${profile.fullName} · The Zine`,
		template: `%s · ${profile.fullName}'s Zine`,
	},
	// A style prototype, not the live site.
	robots: { index: false, follow: false },
};

const nav = [
	{ label: "Home", href: ZINE_BASE, color: colors.white },
	{ label: "Blog", href: `${ZINE_BASE}/blog`, color: colors.pink },
	{ label: "Projects", href: `${ZINE_BASE}#projects`, color: colors.green },
	{ label: "Say hi", href: `${ZINE_BASE}#say-hi`, color: colors.lilac },
];

export default function ZineLayout({ children }: { children: ReactNode }) {
	return (
		// The root layout paints a dark gradient behind every page; this wrapper
		// covers it with the zine's paper background.
		<div
			className={`${displayFont.variable} ${sansFont.variable} ${styles.root} relative isolate flex min-h-dvh flex-col overflow-x-clip text-black`}
		>
			<a
				href="#zine-main"
				className={`${button} ${colors.yellow} sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50`}
			>
				Skip to content
			</a>
			<header className="border-b-4 border-black bg-white">
				<div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-8">
					<Link
						href={ZINE_BASE}
						className={`${display} -rotate-2 border-4 border-black bg-black px-3 py-1 text-xl text-[#FFD60A] shadow-[4px_4px_0_0_#FF4FA3]`}
					>
						DDX Zine
					</Link>
					<nav aria-label="Zine">
						<ul className="flex flex-wrap gap-2 sm:gap-3">
							{nav.map((item) => (
								<li key={item.label}>
									<Link
										href={item.href}
										className={`${button} ${item.color} px-3 py-1 text-sm`}
									>
										{item.label}
									</Link>
								</li>
							))}
						</ul>
					</nav>
				</div>
			</header>

			<main id="zine-main" className="flex-1">
				{children}
			</main>

			<footer className="border-t-4 border-black bg-black text-white">
				<div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-sm font-bold sm:px-8">
					<p>
						Issue #01 · {profile.location} · Style prototype with placeholder
						content.
					</p>
					<Link href="/" className="underline decoration-[#FFD60A] decoration-4 underline-offset-4">
						Back to the current site
					</Link>
				</div>
			</footer>
		</div>
	);
}
