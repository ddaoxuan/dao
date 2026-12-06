import type { Metadata } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import type { ReactNode } from "react";

import { Container, path } from "./_components/ui";
import { profile } from "./_data/profile";
import "./profile.css";

// Self-hosted latin subset (SIL OFL, see _fonts/LICENSE.md): one variable file,
// weight 200 to 500 and the SHRP (sharpness) axis. No network at build.
const geologica = localFont({
	src: [{ path: "./_fonts/Geologica-var.woff2", weight: "200 500", style: "normal" }],
	variable: "--font-geologica",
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
		<div className={`pf ${geologica.variable}`}>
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
			<footer className="close">
				<Container>
					<p>
						{profile.name}, {profile.location.city}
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
