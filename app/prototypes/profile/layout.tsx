import type { Metadata } from "next";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import Link from "next/link";
import type { ReactNode } from "react";

import { LondonTimeInline } from "./_components/london-clock";
import { Container, path } from "./_components/ui";
import { getDeploy } from "./_data/deploy";
import { credits } from "./_data/photos";
import { profile } from "./_data/profile";
import "./profile.css";

// Geist and Geist Mono from the geist package already in the project: no network at build.
const fonts = `${GeistSans.variable} ${GeistMono.variable}`;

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

const builtFormat = new Intl.DateTimeFormat("en-GB", {
	timeZone: "Europe/London",
	day: "numeric",
	month: "short",
	hour: "2-digit",
	minute: "2-digit",
	hourCycle: "h23",
});

export default function ProfileLayout({ children }: { children: ReactNode }) {
	const deploy = getDeploy();
	return (
		<div className={`pf ${fonts}`}>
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
					<div>
						<p>
							{profile.name}, {profile.location.city}
						</p>
						<p className="live">
							<span>
								London <LondonTimeInline />
							</span>
							<span>
								Built{" "}
								<time className="figure" dateTime={deploy.builtAt}>
									{builtFormat.format(new Date(deploy.builtAt))}
								</time>
								{deploy.sha ? <span className="figure"> {deploy.sha}</span> : null}
							</span>
						</p>
						{credits.length ? (
							<p data-credits="">
								Photographs:{" "}
								{credits.map((c, i) => (
									<span key={c.creditUrl}>
										{i ? ", " : null}
										<a href={c.creditUrl} target="_blank" rel="noopener noreferrer">
											{c.credit}
										</a>{" "}
										({c.licence}, Wikimedia Commons)
									</span>
								))}
							</p>
						) : null}
					</div>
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
