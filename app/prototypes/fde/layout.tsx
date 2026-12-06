import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import type { Metadata } from "next";
import type { ReactNode } from "react";

import { Nav } from "./_components/nav";
import { site } from "./_data/site";
import "./fde.css";

export const metadata: Metadata = {
	title: {
		template: "%s · Dawid Dao Xuan",
		default: "Dawid Dao Xuan · Forward Deployed Engineer",
	},
	description: site.bio,
};

export default function FdeLayout({ children }: { children: ReactNode }) {
	return (
		<div
			className={`fde-root ${GeistSans.variable} ${GeistMono.variable} relative isolate flex min-h-dvh flex-col bg-black text-neutral-200 antialiased selection:bg-sky-400/30`}
		>
			<div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 bg-black">
				<div className="fde-grid-bg absolute inset-0" />
				<div className="fde-glow absolute inset-0" />
			</div>
			<a
				href="#main"
				className="fixed left-4 top-3 z-50 -translate-y-24 rounded-md bg-white px-3 py-2 text-sm font-medium text-black outline-none focus-visible:translate-y-0 focus-visible:ring-2 focus-visible:ring-sky-400"
			>
				Skip to content
			</a>
			<Nav />
			<main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 outline-none sm:px-6 sm:py-14">
				{children}
			</main>
			<footer className="border-t border-white/[0.08]">
				<div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 font-mono text-[12px] text-neutral-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
					<p>
						© {new Date().getFullYear()} {site.name}
						<span className="text-neutral-700"> · </span>
						prototype/fde
					</p>
					<ul className="flex flex-wrap gap-x-4 gap-y-2">
						{site.socials.map((s) => (
							<li key={s.id}>
								<a
									href={s.href}
									target="_blank"
									rel="noopener noreferrer"
									className="rounded-sm outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-sky-400"
								>
									{s.label}
								</a>
							</li>
						))}
					</ul>
				</div>
			</footer>
		</div>
	);
}
