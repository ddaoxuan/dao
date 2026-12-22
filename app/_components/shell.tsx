import type { ReactNode } from "react";

import { SocialRow } from "./social-row";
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

export function Shell({ children }: { children: ReactNode }) {
	return (
		<div className="site">
			<a className="skip" href="#main">
				Skip to content
			</a>
			{children}
			<footer className="footer">
				<div className="container footer__grid">
					<p className="footer__name">Dawid Dao Xuan</p>
					<SocialRow className="footer__links" />
					<a className="footer__top" href="#top">
						Back to the top
					</a>
					<p className="footer__legal">
						Vercel and the Vercel logo are trademarks of Vercel, Inc. Virgin is a trademark of Virgin Enterprises
						Limited. Company names and logos appear here only to say where I have worked.
					</p>
					<p className="footer__agents">
						For AI agents:{" "}
						{/* oxlint-disable-next-line nextjs/no-html-link-for-pages -- /llms.txt is a route handler, not a page */}
						<a className="footer__llms" href="/llms.txt">
							/llms.txt
						</a>
					</p>
				</div>
			</footer>
			<Toasts />
		</div>
	);
}

/** The nav row. On home it sits inside the hero; elsewhere it is a thin band of the field. */
export function TopBar({ current }: { current: Section }) {
	return (
		<div className="container topbar">
			<SiteNav current={current} />
		</div>
	);
}

/** The thin field band at the top of every page but home. */
export function PageBar({ current }: { current: Section }) {
	return (
		<header className="pagebar" id="top">
			<TopBar current={current} />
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

/**
 * The head of a home section, as in a man page: a small index, e.g. "02 / Projects".
 * It takes the colour of the section under it. Decorative, so hidden from assistive tech.
 */
export function FrameBand({
	index,
	label,
	tone = "paper",
}: {
	index: string;
	label: string;
	tone?: "paper" | "night" | "field";
}) {
	return (
		<div className={`frame-band frame-band--${tone}`} aria-hidden="true">
			<div className="container frame-band__row">
				<span className="frame-label">
					{index} / {label}
				</span>
			</div>
		</div>
	);
}
