import { Button } from "@ui-sdk/react/button";
import Link from "next/link";
import type { ReactNode } from "react";

import { type AccentShape, FocusFollower, FocusMark } from "./accent";
import { FOCUS, FOCUS_LINKS, WEB_TOPICS as WEB, type WebTopic } from "../_data/focus";
import { PROJECTS } from "../_data/projects";
import { StarBadge } from "../_components/star-badge";
import { href } from "../_lib/site";
import "./focus.css";

const commerce = PROJECTS.find((p) => p.slug === "enterprise-commerce");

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
}: {
	shape?: AccentShape;
	labelledBy: string;
	children: ReactNode;
	end?: boolean;
	compact?: boolean;
	marker?: boolean;
}) {
	return (
		<section
			className={`focus__sec${compact ? " focus__sec--compact" : ""}`}
			aria-labelledby={labelledBy}
			data-topic={shape}
		>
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
 * e-commerce, then SEO, AEO and web performance (one run under one gauge). Text on the right; on wide
 * screens the hero's dots follow in the left column as each section's own finished shape.
 */
export function Focus() {
	return (
		<div className="focus" id="focus">
			<FocusFollower />

			<Sec shape="graph" labelledBy="agents-head">
				<h2 id="agents-head">{FOCUS.agentsTitle}</h2>
				<p className="focus__lead">{FOCUS.agentsLead}</p>
				<p className="focus__actions">
					<Button className="button" render={<Link href={href(FOCUS_LINKS.agents[0].path)} />}>
						{FOCUS_LINKS.agents[0].label}
					</Button>
				</p>
			</Sec>

			<Sec shape="bag" labelledBy="commerce-head">
				<h2 id="commerce-head">
					Next.js <span className="nowrap">e-commerce</span>
				</h2>
				<p className="focus__lead">{FOCUS.commerceLead}</p>
				<p className="focus__actions">
					<Button className="button" render={<Link href={href(FOCUS_LINKS.commerce[0].path)} />}>
						{FOCUS_LINKS.commerce[0].label}
					</Button>
					<Link className="textlink" href={href(FOCUS_LINKS.commerce[1].path)}>
						{FOCUS_LINKS.commerce[1].label}
					</Link>
					{commerce?.stars ? <StarBadge stars={commerce.stars} /> : null}
				</p>
			</Sec>

			<div className="focus__run" role="region" aria-labelledby="web-head">
				{/* One shape, the gauge, for the whole run: its rows are text only. */}
				<span className="focus__at" data-accent-at="gauge" />
				<div className="container focus__runhead">
					<FocusMark shape="gauge" />
					<h2 id="web-head">{FOCUS.webTitle}</h2>
				</div>
				{WEB.map((topic, i) => (
					<Sec key={topic.id} labelledBy={`${topic.id}-head`} end={i === WEB.length - 1} compact>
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
