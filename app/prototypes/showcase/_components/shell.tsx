import { GeistSans } from "geist/font/sans";
import type { ReactNode } from "react";

import { SOCIAL } from "../_data/profile";
import { BASE } from "../_lib/site";
import type { Palette } from "../palettes";
import { PaletteSwitcher } from "./palette-switcher";
import { type Section, SiteNav } from "./site-nav";
import { Toasts } from "./toasts";

export function JsonLd({ data }: { data: Record<string, unknown> }) {
	return (
		<script
			type="application/ld+json"
			dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
		/>
	);
}

/** Every showcase page: the palette wrapper, the skip link, the page, the footer and the toast region. */
export function Shell({
	palette,
	path,
	children,
}: {
	palette: Palette;
	/** The route below BASE, used by the palette switcher, e.g. "/dump". */
	path: string;
	children: ReactNode;
}) {
	return (
		<div className={`sc ${GeistSans.variable}`} data-theme={palette}>
			<a className="skip" href="#main">
				Skip to content
			</a>
			{children}
			<footer className="footer">
				<div className="container footer__grid">
					<p className="footer__name">Dawid Daoxuan, London</p>
					<ul className="footer__links">
						{SOCIAL.map((link) => (
							<li key={link.label}>
								<a href={link.href} target="_blank" rel="noopener noreferrer">
									{link.label}
								</a>
							</li>
						))}
					</ul>
					<PaletteSwitcher palette={palette} path={`${BASE}${path}`} />
					<a className="footer__top" href="#top">
						Back to the top
					</a>
				</div>
			</footer>
			<Toasts />
		</div>
	);
}

/** The nav row. On home it sits inside the hero; elsewhere it is a thin band of the field. */
export function TopBar({ palette, current }: { palette: Palette; current: Section }) {
	return (
		<div className="container topbar">
			<SiteNav palette={palette} current={current} />
		</div>
	);
}

/** The thin field band at the top of every page but home. */
export function PageBar({ palette, current }: { palette: Palette; current: Section }) {
	return (
		<header className="pagebar" id="top">
			<TopBar palette={palette} current={current} />
		</header>
	);
}

/** A modest page head on paper: the page's single h1, one line under it, and optional meta. */
export function PageHead({ title, lead, children }: { title: ReactNode; lead?: ReactNode; children?: ReactNode }) {
	return (
		<div className="container pagehead">
			<h1 className="pagehead__title">{title}</h1>
			{lead ? <p className="pagehead__lead">{lead}</p> : null}
			{children}
		</div>
	);
}
