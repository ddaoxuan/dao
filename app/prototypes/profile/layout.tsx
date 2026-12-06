import type { Metadata } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import type { ReactNode } from "react";

import { Container, path } from "./_components/ui";
import { profile } from "./_data/profile";
import "./profile.css";

// Self-hosted latin subsets (SIL OFL, see _fonts/LICENSE.md): no network at build.
const oswald = localFont({
	src: [{ path: "./_fonts/Oswald-700.woff2", weight: "700", style: "normal" }],
	variable: "--font-oswald",
	display: "swap",
});
const archivo = localFont({
	src: [
		{ path: "./_fonts/Archivo-400.woff2", weight: "400", style: "normal" },
		{ path: "./_fonts/Archivo-500.woff2", weight: "500", style: "normal" },
	],
	variable: "--font-archivo",
	display: "swap",
});
const archivoNarrow = localFont({
	src: [{ path: "./_fonts/ArchivoNarrow-500.woff2", weight: "500", style: "normal" }],
	variable: "--font-archivo-narrow",
	display: "swap",
});

export const metadata: Metadata = {
	title: { default: profile.name, template: `%s · ${profile.name}` },
	// Prototype guard, like the other prototypes: keep these routes out of
	// search until the design is promoted to the root. Remove on promotion.
	robots: { index: false, follow: true },
};

const nav = [
	{ href: path("/blog"), label: "Writing" },
	{ href: path("/about"), label: "About" },
	{ href: path("#contact"), label: "Contact" },
];

export default function ProfileLayout({ children }: { children: ReactNode }) {
	return (
		<div className={`pf ${oswald.variable} ${archivo.variable} ${archivoNarrow.variable}`}>
			<a className="skip" href="#main">
				Skip to content
			</a>
			<header>
				<Container className="nav">
					<Link href={path()} className="wordmark" aria-label={`${profile.name}, home`}>
						{profile.name}
					</Link>
					<nav aria-label="Main">
						<ul>
							{nav.map((item) => (
								<li key={item.href}>
									<Link href={item.href}>{item.label}</Link>
								</li>
							))}
						</ul>
					</nav>
				</Container>
			</header>
			<main id="main">{children}</main>
			<footer className="colophon">
				<Container>
					<p>
						{profile.name}, {profile.location.city}. {profile.role} at {profile.employer.name}.
						Set in Oswald and Archivo.
					</p>
					<ul>
						{profile.links.map((link) => (
							<li key={link.label}>
								<a href={link.href} target="_blank" rel="noopener noreferrer">
									{link.label}
								</a>
							</li>
						))}
						<li>
							<a href={path("/llms.txt")}>llms.txt</a>
						</li>
					</ul>
				</Container>
			</footer>
		</div>
	);
}
