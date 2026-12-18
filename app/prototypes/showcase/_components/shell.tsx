import { GeistSans } from "geist/font/sans";
import { type ReactNode, Suspense } from "react";

import { BASE } from "../_lib/site";
import { CopyMarkdown } from "./copy-markdown";
import { PageProvider } from "./page-context";
import { PreviewOptions } from "./preview-options";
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

/** Every showcase page: the token wrapper, the skip link, the page, the footer and the toast region. */
export function Shell({
	preview,
	markdown,
	children,
}: {
	/** Which prototype options the footer lists, if any. */
	preview?: "home" | "article";
	/** The page as Markdown, for the Copy as Markdown button in the top bar. */
	markdown: string;
	children: ReactNode;
}) {
	return (
		<div className={`sc ${GeistSans.variable}`}>
			<a className="skip" href="#main">
				Skip to content
			</a>
			<PageProvider value={{ markdown }}>
				{children}
				<footer className="footer">
					<div className="container footer__grid">
						<p className="footer__name">Dawid Dao Xuan</p>
						<SocialRow className="footer__links" />
						<a className="footer__top" href="#top">
							Back to the top
						</a>
						<p className="footer__agents">
							For AI agents:{" "}
							<a className="footer__llms" href={`${BASE}/llms.txt`}>
								/llms.txt
							</a>
						</p>
						{preview ? (
							<Suspense>
								<PreviewOptions kind={preview} />
							</Suspense>
						) : null}
					</div>
				</footer>
			</PageProvider>
			<Toasts />
		</div>
	);
}

/** The nav row, with Copy as Markdown at its end. On home it sits inside the hero; elsewhere it is a thin band of the field. */
export function TopBar({ current }: { current: Section }) {
	return (
		<div className="container topbar">
			<SiteNav current={current} />
			<CopyMarkdown />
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
