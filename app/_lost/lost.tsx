"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

import { ABOUT_PAGE, DUMP_PAGE, PROJECTS_PAGE } from "../_data/pages";
import { href } from "../_lib/site";
import { type Candidate, readablePath, suggest } from "../_lib/suggest";

import { Dotted404 } from "./dotted-404";

import "./lost.css";

const SECTIONS = [
	{ path: "/projects", title: PROJECTS_PAGE.title },
	{ path: "/dump", title: DUMP_PAGE.title },
	{ path: "/about", title: ABOUT_PAGE.title },
];

const never = () => () => {};

export function Lost({ candidates }: { candidates: Candidate[] }) {
	const pathname = useSyncExternalStore(
		never,
		() => window.location.pathname,
		() => null,
	);
	const path = pathname === null ? null : readablePath(pathname);
	const found = pathname === null ? null : suggest(pathname, candidates);

	return (
		<main className="lost container" id="main">
			<div className="lost__intro">
				<div>
					<h1 className="pagehead__title">Page not found</h1>
					<p className="lost__path">No page at {path === null ? "this address" : <code>{path}</code>}.</p>
				</div>
				<Dotted404 />
			</div>
			{found ? (
				<section className="lost__result" aria-labelledby="lost-suggested">
					<h2 className="list-group__title" id="lost-suggested">
						Suggested page
					</h2>
					<p className="lost__title">
						<Link className="textlink" href={href(found.path)}>
							{found.title}
						</Link>
					</p>
					{found.summary ? <p className="lost__summary">{found.summary}</p> : null}
				</section>
			) : null}
			<section className="lost__browse" aria-labelledby="lost-browse">
				<h2 className="list-group__title" id="lost-browse">
					Browse the site
				</h2>
				<ul className="lost__links">
					{SECTIONS.map(({ path, title }) => (
						<li key={path}>
							<Link className="textlink" href={href(path)}>
								{title}
							</Link>
						</li>
					))}
				</ul>
			</section>
		</main>
	);
}
