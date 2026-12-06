import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import { Container, path } from "./_components/ui";
import { profile } from "./_data/profile";
import "./profile.css";

export const metadata: Metadata = {
	title: { default: profile.name, template: `%s · ${profile.name}` },
	// Prototype guard, like the other prototypes: keep these routes out of
	// search until the design is promoted to the root. Remove on promotion.
	robots: { index: false, follow: true },
};

const nav = [
	{ href: path("/about"), label: "About" },
	{ href: path("/blog"), label: "Writing" },
	{ href: path("#contact"), label: "Say hello" },
];

export default function ProfileLayout({ children }: { children: ReactNode }) {
	return (
		<div className="pf relative flex min-h-dvh flex-col text-base leading-relaxed">
			<a
				href="#main"
				className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-10 focus:rounded-md focus:bg-(--pf-surface) focus:px-3 focus:py-2"
			>
				Skip to content
			</a>
			<header className="border-b border-(--pf-border)">
				<Container>
					<div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4">
						<Link href={path()} className="font-semibold tracking-tight">
							{profile.name}
						</Link>
						<nav aria-label="Main">
							<ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-(--pf-muted)">
								{nav.map((item) => (
									<li key={item.href}>
										<Link
											href={item.href}
											className="inline-flex min-h-11 items-center hover:text-(--pf-fg)"
										>
											{item.label}
										</Link>
									</li>
								))}
							</ul>
						</nav>
					</div>
				</Container>
			</header>
			<main id="main" className="flex-1">
				{children}
			</main>
			<footer className="border-t border-(--pf-border) py-10 text-sm text-(--pf-muted)">
				<Container>
					<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
						<p>
							{profile.name}, {profile.location.city}. {profile.role} at{" "}
							{profile.employer.name}.
						</p>
						<ul className="flex flex-wrap gap-x-5 gap-y-1">
							{profile.links.map((link) => (
								<li key={link.label}>
									<a
										href={link.href}
										target="_blank"
										rel="noopener noreferrer"
										className="inline-flex min-h-11 items-center hover:text-(--pf-fg)"
									>
										{link.label}
									</a>
								</li>
							))}
							<li>
								<a
									href={path("/llms.txt")}
									className="inline-flex min-h-11 items-center hover:text-(--pf-fg)"
								>
									llms.txt
								</a>
							</li>
						</ul>
					</div>
				</Container>
			</footer>
		</div>
	);
}
