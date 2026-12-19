import Link from "next/link";
import type { ReactNode } from "react";

import { Backdrop } from "./backdrop";
import { type TocItem, Toc } from "./toc";

/**
 * The long-form page: a calm single column with a modest title, one quiet meta line,
 * an optional wide figure, and an "On this page" rail with scrollspy on wide screens.
 */
export function Article({
	back,
	mark,
	note,
	title,
	lead,
	meta,
	link,
	figure,
	toc = [],
	children,
	after,
}: {
	back: { label: string; href: string };
	/** A logo or favicon shown above the title. */
	mark?: ReactNode;
	/** A short line under the meta, e.g. what was published from this role. */
	note?: ReactNode;
	title: ReactNode;
	lead?: ReactNode;
	/** One quiet line: date, reading time, role. Pass spans; they are spaced, not dotted. */
	meta?: ReactNode;
	/** One small link to the live site or repo, near the title. */
	link?: { label: string; href: string };
	figure?: ReactNode;
	toc?: TocItem[];
	children: ReactNode;
	/** Pager or "more" links after the body. */
	after?: ReactNode;
}) {
	return (
		<main id="main" className="article">
			<Backdrop />
			<div className="container">
				<header className="article__head">
					<Link className="article__back" href={back.href}>
						{back.label}
					</Link>
					{mark ? <div className="article__mark">{mark}</div> : null}
					<h1 className="article__title">{title}</h1>
					{lead ? <p className="article__lead">{lead}</p> : null}
					{meta || link ? (
						<p className="article__meta">
							{meta}
							{link ? (
								<a className="article__link" href={link.href} target="_blank" rel="noopener noreferrer">
									{link.label}
									<span className="article__link-arrow" aria-hidden="true">
										↗
									</span>
								</a>
							) : null}
						</p>
					) : null}
					{note ? <div className="article__note">{note}</div> : null}
				</header>

				{figure ? <div className="article__figure">{figure}</div> : null}

				<div className="article__layout">
					{toc.length > 1 ? (
						<aside className="article__rail">
							<Toc items={toc} />
						</aside>
					) : null}
					<article className="article__body prose">{children}</article>
				</div>

				{after ? <div className="article__after">{after}</div> : null}
			</div>
		</main>
	);
}
