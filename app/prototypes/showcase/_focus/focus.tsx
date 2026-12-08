import { Button } from "@ui-sdk/react/button";
import Link from "next/link";
import type { ReactNode } from "react";


import { type AccentShape, FocusFollower, FocusMark } from "../_heroes/v3-accent";
import { FOCUS, WEB_TOPICS as WEB, type WebTopic } from "../_data/focus";
import { PROJECTS } from "../_data/projects";
import { href, type View } from "../_lib/site";
import "./focus.css";

const commerce = PROJECTS.find((p) => p.slug === "enterprise-commerce");
const fact = (term: string) => commerce?.facts.find((f) => f.term === term)?.detail.split(",")[0] ?? "";

function TopicLink({ link }: { link: NonNullable<WebTopic["link"]> }) {
	return link.external ? (
		<a className="textlink" href={link.href} target="_blank" rel="noopener noreferrer">
			{link.label}
		</a>
	) : (
		<a className="textlink" href={link.href}>
			{link.label}
		</a>
	);
}

/** A section with the follower's marker (when it has a shape) at its top and its own still shape for narrow screens. */
function Sec({
	shape,
	labelledBy,
	children,
	end,
	compact,
	marker = true,
}: { shape?: AccentShape; labelledBy: string; children: ReactNode; end?: boolean; compact?: boolean; marker?: boolean }) {
	return (
		<section className={`focus__sec${compact ? " focus__sec--compact" : ""}`} aria-labelledby={labelledBy} data-topic={shape}>
			{marker && shape ? <span className="focus__at" data-accent-at={shape} /> : null}
			<div className="container focus__grid">
				{shape ? <FocusMark shape={shape} /> : null}
				<div className="focus__text">{children}</div>
			</div>
			{end ? <span className="focus__at focus__at--end" data-accent-end="" /> : null}
		</section>
	);
}

/**
 * The home sections after the hero, in order: AI agents and software factories, Next.js
 * e-commerce, then SEO, AEO and web performance. Text on the right; on wide screens the hero's
 * dots follow in the left column as each section's own finished shape.
 */
export function Focus({ view }: { view: View }) {
	return (
		<div className="focus" id="focus">
			<FocusFollower />

			<Sec shape="graph" labelledBy="agents-head">
				<h2 id="agents-head">{FOCUS.agentsTitle}</h2>
				<p className="focus__lead">{FOCUS.agentsLead}</p>
				<p className="focus__actions">
					<Button className="button" render={<Link href={href(view, "/projects/vercel")} />}>
						The work at Vercel
					</Button>
					<Link className="textlink" href={href(view, "/dump/what-a-software-factory-is")}>
						What a software factory is
					</Link>
				</p>
			</Sec>

			<Sec shape="bag" labelledBy="commerce-head">
				<h2 id="commerce-head">
					Next.js <span className="nowrap">e-commerce</span>
				</h2>
				<p className="focus__lead">{commerce?.summary}</p>
				<p className="focus__facts">
					<span>{commerce?.owner}enterprise-commerce</span>
					<span>{fact("My commits")} commits</span>
					<span>{fact("Stars")} stars</span>
				</p>
				<p className="focus__actions">
					<Button className="button" render={<Link href={href(view, "/projects/enterprise-commerce")} />}>
						enterprise-commerce
					</Button>
				</p>
			</Sec>

			<div className="focus__run" role="region" aria-labelledby="web-head">
				{/* The run's heading belongs to its first topic: the follower turns to that shape here. */}
				<span className="focus__at" data-accent-at={WEB[0].shape} />
				<div className="container focus__runhead">
					<h2 id="web-head">{FOCUS.webTitle}</h2>
				</div>
				{WEB.map((topic, i) => (
					<Sec key={topic.id} shape={topic.shape} labelledBy={`${topic.id}-head`} end={i === WEB.length - 1} marker={i > 0} compact>
						<h3 id={`${topic.id}-head`}>
							{topic.title}
							{topic.aside ? <span className="focus__aside">{topic.aside}</span> : null}
						</h3>
						<p className="focus__line">
							{topic.line} {topic.link ? <TopicLink link={topic.link} /> : null}
						</p>
					</Sec>
				))}
			</div>
		</div>
	);
}
