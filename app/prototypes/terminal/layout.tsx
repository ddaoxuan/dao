import { GeistMono } from "geist/font/mono";
import type { Metadata } from "next";
import { TerminalHeader } from "./_components/terminal-header";
import { focusRing, link } from "./_components/styles";
import { profile, socials } from "./content";

export const metadata: Metadata = {
	title: {
		default: `${profile.name} · terminal`,
		template: `%s · ${profile.handle}@${profile.host}`,
	},
	description: `${profile.role}. ${profile.bio}`,
};

export default function TerminalLayout({ children }: { children: React.ReactNode }) {
	return (
		<div
			className={`${GeistMono.className} relative min-h-dvh bg-[#0a0a0a] text-[13px] leading-relaxed text-neutral-300 antialiased selection:bg-emerald-400/25 selection:text-neutral-50 sm:text-sm`}
		>
			{/* Paint the page behind the window too, so overscroll never shows the root theme. */}
			<style>{"html,body{background:#0a0a0a;color-scheme:dark}"}</style>
			<a
				href="#main"
				className={`${focusRing} sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:bg-neutral-900 focus:px-3 focus:py-2 focus:text-neutral-100`}
			>
				skip to content
			</a>
			<div className="mx-auto max-w-4xl sm:px-6 sm:py-10">
				<div className="flex min-h-dvh flex-col bg-[#0d0d0d] sm:min-h-0 sm:rounded-lg sm:border sm:border-neutral-800 sm:shadow-2xl sm:shadow-black/50">
					<TerminalHeader />
					<main id="main" tabIndex={-1} className="min-w-0 flex-1 px-4 py-6 outline-none sm:px-8 sm:py-8">
						{children}
					</main>
					<footer className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-neutral-800 px-4 py-2 text-[11px] text-neutral-500 sm:px-8">
						<ul className="flex gap-4" aria-label="Elsewhere">
							{socials.map((social) => (
								<li key={social.id}>
									<a href={social.href} target="_blank" rel="noopener noreferrer" className={link}>
										{social.id}
									</a>
								</li>
							))}
						</ul>
						<p>
							<span className="text-emerald-400">●</span> placeholder content · utf-8 · zsh
						</p>
					</footer>
				</div>
			</div>
		</div>
	);
}
