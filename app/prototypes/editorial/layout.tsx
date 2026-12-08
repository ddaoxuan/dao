import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import { Container } from "./components/grid";
import { Nav } from "./components/nav";
import { BASE, profile } from "./content";
import "./editorial.css";

export const metadata: Metadata = {
	title: {
		default: "Dawid Dao Xuan · Editorial prototype",
		template: "%s · Dawid Dao Xuan",
	},
	description: profile.bio,
};

export default function EditorialLayout({ children }: { children: ReactNode }) {
	return (
		<div
			className={`editorial ${GeistSans.className} ${GeistMono.variable} relative isolate flex min-h-dvh flex-col bg-white text-black antialiased`}
		>
			<a
				href="#content"
				className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10 focus:bg-black focus:px-3 focus:py-2 focus:text-sm focus:text-white"
			>
				Skip to content
			</a>

			<header>
				<Container className="flex flex-col gap-4 py-6 sm:flex-row sm:items-baseline sm:justify-between">
					<Link
						href={BASE}
						className="text-sm font-semibold tracking-tight hover:text-[var(--ed-accent)]"
					>
						{profile.name}
					</Link>
					<Nav />
				</Container>
			</header>

			<main id="content" tabIndex={-1} className="flex-1 outline-none">
				{children}
			</main>

			<footer>
				<Container>
					<div className="grid grid-cols-1 gap-6 border-t border-[var(--ed-rule)] py-8 text-sm md:grid-cols-12">
						<p className="font-mono text-xs text-neutral-500 md:col-span-3">
							© {new Date().getFullYear()} {profile.name}
						</p>
						<ul className="flex flex-wrap gap-x-6 gap-y-2 md:col-span-9">
							{profile.socials.map((s) => (
								<li key={s.label}>
									<a
										href={s.href}
										target="_blank"
										rel="noopener noreferrer"
										className="hover:text-[var(--ed-accent)]"
									>
										{s.label}
										<span className="sr-only"> (opens in a new tab)</span>
										<span aria-hidden="true"> ↗</span>
									</a>
								</li>
							))}
						</ul>
					</div>
				</Container>
			</footer>
		</div>
	);
}
