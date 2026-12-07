import { GeistSans } from "geist/font/sans";
import type { ReactNode } from "react";

import { SOCIAL } from "../_data/profile";
import { BASE } from "../_lib/site";
import type { Palette } from "../palettes";
import { EmailButton } from "./email-dialog";
import { PaletteSwitcher } from "./palette-switcher";
import { POPUP_ROOT_ID } from "./popup-root";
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
	/** The route below BASE, used by the palette switcher, e.g. "/blog". */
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
						<li>
							<EmailButton label="Email" className="footer__email" />
						</li>
					</ul>
					<PaletteSwitcher palette={palette} path={`${BASE}${path}`} />
					<a className="footer__top" href="#top">
						Back to the top
					</a>
				</div>
			</footer>
			<div id={POPUP_ROOT_ID} className="popups" />
			<Toasts />
		</div>
	);
}

/** The nav bar that sits on the field at the top of every page. */
export function TopBar({ palette, current }: { palette: Palette; current: Section }) {
	return (
		<div className="container topbar">
			<SiteNav palette={palette} current={current} />
			<EmailButton label="Email me" className="button button--small topbar__email" />
		</div>
	);
}

/** The field-coloured page head for every page but home. */
export function Masthead({
	palette,
	current,
	title,
	lead,
	children,
}: {
	palette: Palette;
	current: Section;
	title: ReactNode;
	lead?: ReactNode;
	children?: ReactNode;
}) {
	return (
		<header className="masthead" id="top">
			<TopBar palette={palette} current={current} />
			<div className="container masthead__body">
				<h1 className="masthead__title">{title}</h1>
				{lead ? <p className="masthead__lead">{lead}</p> : null}
				{children}
			</div>
		</header>
	);
}
