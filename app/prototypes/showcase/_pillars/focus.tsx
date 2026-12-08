import { Button } from "@ui-sdk/react/button";
import Link from "next/link";

import { FocusFollower, FocusMark } from "../_heroes/v3-accent";
import { PROJECTS } from "../_data/projects";
import { href, type View } from "../_lib/site";
import "./focus.css";

const commerce = PROJECTS.find((p) => p.slug === "enterprise-commerce");
const fact = (term: string) => commerce?.facts.find((f) => f.term === term)?.detail.split(",")[0] ?? "";

/**
 * The default home section after the hero: two short, text-led sections, commerce then agents.
 * Beside them the hero's dots follow as a small accent (a bag, then an agent graph).
 * The projects band below carries the screenshot and the detail; this only names the work.
 */
export function Focus({ view }: { view: View }) {
	return (
		<div className="focus" id="focus">
			<FocusFollower />

			<section className="focus__sec" aria-labelledby="commerce-head">
				<span className="focus__at" data-accent-at="bag" />
				<div className="container focus__grid">
					<FocusMark shape="bag" />
					<div className="focus__text">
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
					</div>
				</div>
			</section>

			<section className="focus__sec" aria-labelledby="agents-head">
				<span className="focus__at" data-accent-at="graph" />
				<div className="container focus__grid">
					<FocusMark shape="graph" />
					<div className="focus__text">
						<h2 id="agents-head">AI agents and software factories</h2>
						<p className="focus__lead">
							I build them at Vercel with customer teams. Coding agents take a spec to a pull request that people review.
						</p>
						<p className="focus__actions">
							<Button className="button" render={<Link href={href(view, "/projects/vercel")} />}>
								The work at Vercel
							</Button>
							<Link className="textlink" href={href(view, "/dump/what-a-software-factory-is")}>
								What a software factory is
							</Link>
						</p>
					</div>
				</div>
				<span className="focus__at focus__at--end" data-accent-end="" />
			</section>
		</div>
	);
}
