import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import commerceShot from "../_images/commerce.jpg";
import { href } from "../_lib/site";
import type { Palette } from "../palettes";
import { StepList } from "./v3-steps";
import "./v3.css";

function Check() {
	return (
		<svg className="pv3-icon pv3-icon--check" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
			<path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
		</svg>
	);
}

function PullIcon() {
	return (
		<svg className="pv3-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
			<g fill="none" stroke="currentColor" strokeWidth="1.5">
				<circle cx="4" cy="3.5" r="1.75" />
				<circle cx="4" cy="12.5" r="1.75" />
				<circle cx="12" cy="12.5" r="1.75" />
				<path d="M4 5.25v5.5M12 10.75V6.5a2 2 0 0 0-2-2H7.5" strokeLinecap="round" />
			</g>
		</svg>
	);
}

function SpecCard() {
	return (
		<figure className="pv3-visual pv3-spec" aria-label="An example spec">
			<figcaption className="pv3-visual__note">Example spec</figcaption>
			<p className="pv3-spec__title">Filter search results by size</p>
			<dl className="pv3-spec__rows">
				<div>
					<dt>Goal</dt>
					<dd>Shoppers narrow results by size.</dd>
				</div>
				<div>
					<dt>Done when</dt>
					<dd>The filter is in the URL and tests pass.</dd>
				</div>
			</dl>
		</figure>
	);
}

function PullRow() {
	return (
		<figure className="pv3-visual pv3-pr" aria-label="An example pull request">
			<figcaption className="pv3-visual__note">Example pull request</figcaption>
			<div className="pv3-pr__row">
				<PullIcon />
				<div className="pv3-pr__text">
					<p className="pv3-pr__title">Filter search results by size</p>
					<p className="pv3-pr__meta">Opened by a coding agent</p>
				</div>
			</div>
			<p className="pv3-badge pv3-badge--ok">
				<Check />
				Checks passing
			</p>
		</figure>
	);
}

function ReviewRow() {
	return (
		<figure className="pv3-visual pv3-review" aria-label="An example review">
			<figcaption className="pv3-visual__note">Example review</figcaption>
			<ol className="pv3-review__trail">
				<li>
					<Check />
					Checks passed
				</li>
				<li>
					<Check />
					Approved by a reviewer
				</li>
				<li className="pv3-review__merged">
					<PullIcon />
					Merged
				</li>
			</ol>
		</figure>
	);
}

function StoreCrop() {
	return (
		<figure className="pv3-visual pv3-shot">
			<Image
				src={commerceShot}
				alt="The enterprise-commerce demo store: a header with category menu and search, a sale bar, and a kayaking hero."
				sizes="(min-width: 60rem) 28rem, calc(100vw - 48px)"
				placeholder="blur"
			/>
		</figure>
	);
}

function FreshRow() {
	return (
		<figure className="pv3-visual pv3-fresh" aria-label="Caching and Core Web Vitals, as a sketch">
			<p className="pv3-visual__note">Incremental static regeneration</p>
			<ol className="pv3-fresh__flow">
				<li className="pv3-chip">Cached</li>
				<li className="pv3-chip">Revalidate</li>
				<li className="pv3-chip pv3-chip--strong">Fresh</li>
			</ol>
			<p className="pv3-visual__note">Core Web Vitals</p>
			<ul className="pv3-fresh__vitals" aria-label="Core Web Vitals">
				<li className="pv3-chip">LCP</li>
				<li className="pv3-chip">INP</li>
				<li className="pv3-chip">CLS</li>
			</ul>
		</figure>
	);
}

const STEPS: { title: string; line: string; visual: ReactNode }[] = [
	{ title: "A clear spec", line: "With customer teams at Vercel, a well-specified task comes first.", visual: <SpecCard /> },
	{ title: "An agent opens a PR", line: "A coding agent writes the change and runs the checks.", visual: <PullRow /> },
	{ title: "A person merges", line: "CI and a human review decide what ships.", visual: <ReviewRow /> },
	{ title: "Next.js storefronts", line: "Like enterprise-commerce, on Shopify and Algolia.", visual: <StoreCrop /> },
	{ title: "Fast and fresh", line: "Core Web Vitals, and ISR for large catalogues.", visual: <FreshRow /> },
];

/** Pillars variant 3: a sticky title beside five steps, one marked as you scroll. */
export function PillarsV3({ palette }: { palette: Palette }) {
	return (
		<section className="pv3" id="focus" aria-labelledby="pv3-head">
			<div className="container pv3__grid">
				<header className="pv3__head">
					<h2 id="pv3-head">Agents and storefronts</h2>
					<p>Software factories at Vercel, and Next.js e-commerce.</p>
				</header>

				<div className="pv3__body">
					<StepList className="pv3__steps">
						{STEPS.map((step, i) => (
							<li key={step.title} className="pv3-step">
								<div className="pv3-step__text">
									<span className="pv3-step__num" aria-hidden="true">
										{i + 1}
									</span>
									<h3>{step.title}</h3>
									<p>{step.line}</p>
								</div>
								{step.visual}
							</li>
						))}
					</StepList>

					<p className="pv3__links">
						<Link href={href(palette, "/projects/vercel")}>The work at Vercel</Link>
						<Link href={href(palette, "/projects/enterprise-commerce")}>The enterprise-commerce project</Link>
					</p>
				</div>
			</div>
		</section>
	);
}
