import { Button } from "@ui-sdk/react/button";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { JsonLd, Masthead, Shell } from "../_components/shell";
import type { Shot as ShotData } from "../_data/types";
import { absolute, href } from "../_lib/site";
import type { Palette } from "../palettes";
import { caseName, casePath, caseTitle, type Entry } from "./names";
import "./case.css";

const AUTHOR = { "@type": "Person", name: "Dawid Daoxuan", url: absolute("") };

function jsonLd(entry: Entry): Record<string, unknown> {
	const url = absolute(casePath(entry));
	if (entry.kind === "project") {
		return {
			"@context": "https://schema.org",
			"@type": "CreativeWork",
			name: entry.owner ? `${entry.owner}${entry.title}` : entry.title,
			description: entry.summary,
			...(entry.links[0] ? { url: entry.links[0].href } : {}),
			mainEntityOfPage: url,
			author: AUTHOR,
		};
	}
	return {
		"@context": "https://schema.org",
		"@type": "WebPage",
		name: caseTitle(entry),
		description: entry.summary,
		url,
		...(entry.company
			? {
					about: {
						"@type": "Organization",
						name: entry.company,
						...(entry.links[0] ? { url: entry.links[0].href } : {}),
					},
				}
			: {}),
		author: entry.current && entry.role && entry.company
			? { ...AUTHOR, jobTitle: entry.role, worksFor: { "@type": "Organization", name: entry.company } }
			: AUTHOR,
	};
}

/** A quiet "to come" blank, and one line saying what belongs there. */
function ToCome({ label, line }: { label: string; line: string }) {
	return (
		<div className="case-tocome">
			<span className="fill">{label}</span>
			<p>{line}</p>
		</div>
	);
}

function Shot({ shot, sizes, priority }: { shot: ShotData; sizes: string; priority?: boolean }) {
	return <Image src={shot.src} alt={shot.alt} sizes={sizes} priority={priority} placeholder="blur" />;
}

const WIDE = "(max-width: 1440px) 100vw, 1312px";

function Figure({ entry, slotAlt }: { entry: Entry; slotAlt?: string }) {
	const desktop = entry.shots.filter((shot) => shot.kind === "desktop");
	const mobile = entry.shots.find((shot) => shot.kind === "mobile");
	const lead = desktop[0];

	if (!lead) {
		return (
			<div className="case-slot" data-slot={`${entry.kind}-${entry.slug}`} data-alt={slotAlt}>
				<p>Screenshots to come</p>
			</div>
		);
	}

	const frame = (
		<div className="case-frame">
			<Shot shot={lead} sizes={WIDE} priority />
		</div>
	);
	if (!mobile) return frame;

	return (
		<Tabs defaultValue="desktop" className="tabs case-tabs">
			<TabsList aria-label="Screenshot size">
				<TabsTab value="desktop">Desktop</TabsTab>
				<TabsTab value="mobile">Mobile</TabsTab>
			</TabsList>
			<TabsPanel value="desktop">{frame}</TabsPanel>
			<TabsPanel value="mobile" className="case-phone-panel">
				<div className="case-frame case-frame--phone">
					<Shot shot={mobile} sizes="320px" />
				</div>
			</TabsPanel>
		</Tabs>
	);
}

/** One section on the big-type grid: the head on columns 1 to 4, the body on 5 to 12. */
function Row({ id, title, children }: { id: string; title: string; children: ReactNode }) {
	return (
		<section className="case-row container" aria-labelledby={id}>
			<h2 id={id} className="case-h2">
				{title}
			</h2>
			<div className="case-row__body">{children}</div>
		</section>
	);
}

function Lines({ items, className }: { items: string[]; className: string }) {
	return (
		<ul className={className}>
			{items.map((item) => (
				<li key={item}>{item}</li>
			))}
		</ul>
	);
}

export function CaseStudy({
	entry,
	others,
	palette,
	slotAlt,
}: {
	entry: Entry;
	/** The other entries of the same kind, for the Next band. */
	others: Entry[];
	palette: Palette;
	/** What photo or screenshot belongs in the empty image slot. */
	slotAlt?: string;
}) {
	const isWork = entry.kind === "work";
	const detail = entry.shots.filter((shot) => shot.kind === "desktop")[1];

	const title =
		entry.kind === "project" && entry.owner ? (
			<>
				<span className="case-owner">{entry.owner}</span>
				{entry.title}
			</>
		) : (
			caseName(entry)
		);
	const lead =
		entry.kind === "work" && entry.role && entry.company ? (
			<>
				<strong>At {entry.company}.</strong> {entry.summary}
			</>
		) : (
			entry.summary
		);

	return (
		<Shell palette={palette} path={casePath(entry)}>
			<JsonLd data={jsonLd(entry)} />
			<Masthead palette={palette} current={isWork ? "work" : "projects"} title={title} lead={lead}>
				<dl className="case-meta">
					<div>
						<dt>When</dt>
						<dd className="case-meta__when">
							{entry.period ?? <span className="fill">Dates to come</span>}
							{entry.kind === "work" && entry.current ? <span className="case-now">Now</span> : null}
						</dd>
					</div>
					{entry.facts.map((fact) => (
						<div key={fact.term}>
							<dt>{fact.term}</dt>
							<dd>{fact.detail}</dd>
						</div>
					))}
				</dl>
			</Masthead>

			<main id="main" className="case">
				<div className="container case-figure">
					<Figure entry={entry} slotAlt={slotAlt} />
				</div>

				<Row id="case-context" title="Context">
					{entry.context ? (
						<div className="case-prose">
							{entry.context.map((paragraph) => (
								<p key={paragraph}>{paragraph}</p>
							))}
						</div>
					) : (
						<ToCome label="Context to come" line="The company or the problem, and where I came in." />
					)}
				</Row>

				<Row id="case-owned" title="What I owned">
					{entry.owned ? (
						<Lines items={entry.owned} className="case-lines" />
					) : (
						<ToCome label="Scope to come" line="Scope, the decisions I made, and who I worked with." />
					)}
				</Row>

				{entry.built ? (
					<section className="case-built container" aria-labelledby="case-built">
						<h2 id="case-built" className="case-h2">
							What I built
						</h2>
						<ol className="case-built__list">
							{entry.built.map((item, index) => (
								<li key={item}>
									<span className="case-built__n" aria-hidden="true">
										{String(index + 1).padStart(2, "0")}
									</span>
									<p>{item}</p>
								</li>
							))}
						</ol>
						{detail ? (
							<div className="case-frame case-built__shot">
								<Shot shot={detail} sizes="(max-width: 960px) 100vw, 880px" />
							</div>
						) : null}
					</section>
				) : (
					<Row id="case-built" title="What I built">
						<ToCome label="Details to come" line="What I built, with screenshots where I can share them." />
					</Row>
				)}

				<Row id="case-impact" title="Impact">
					{entry.impact ? (
						<Lines items={entry.impact} className="case-lines" />
					) : (
						<ToCome label="Impact to come" line="What changed because of the work, with numbers where I can share them." />
					)}
				</Row>

				<div className="case-pair container">
					<section aria-labelledby="case-stack">
						<h2 id="case-stack" className="case-h2 case-h2--small">
							Stack
						</h2>
						{entry.stack ? (
							<ul className="case-tags">
								{entry.stack.map((tool) => (
									<li key={tool}>{tool}</li>
								))}
							</ul>
						) : (
							<ToCome label="Stack to come" line="The tools and platforms the work ran on." />
						)}
					</section>
					<section aria-labelledby="case-links">
						<h2 id="case-links" className="case-h2 case-h2--small">
							Links
						</h2>
						{entry.links.length > 0 ? (
							<div className="case-links">
								{entry.links.map((link, index) => (
									<Button
										key={link.href}
										className={index === 0 ? "button" : "button button--quiet"}
										render={<a href={link.href} target="_blank" rel="noopener noreferrer" />}
									>
										{link.label}
									</Button>
								))}
							</div>
						) : (
							<ToCome label="Links to come" line="Live pages, source code or write-ups, where they are public." />
						)}
					</section>
				</div>

				<section className="case-next" aria-labelledby="case-next">
					<div className="container case-next__grid">
						<h2 id="case-next" className="case-h2">
							{isWork ? "More work" : "More projects"}
						</h2>
						<div className="case-next__body">
							<ul className="case-next__list">
								{others.map((other) => (
									<li key={other.slug}>
										<Link href={href(palette, casePath(other))}>
											<span className="case-next__name">
												{other.kind === "project" && other.owner ? other.owner : null}
												{caseName(other)}
											</span>
											<span className="case-next__line">
												{other.kind === "work" && other.role && other.company ? other.company : other.summary}
											</span>
										</Link>
									</li>
								))}
							</ul>
							<Link className="case-next__back" href={href(palette, isWork ? "#work" : "#projects")}>
								{isWork ? "All work on the home page" : "All projects on the home page"}
							</Link>
						</div>
					</div>
				</section>
			</main>
		</Shell>
	);
}
