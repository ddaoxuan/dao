import Link from "next/link";

import { href } from "../_lib/site";
import type { Palette } from "../palettes";
import { Ticker } from "./v4-ticker";
import "./v4.css";

const WORDS = [
	"AI agents",
	"software factories",
	"evals",
	"PR review",
	"coding agents",
	"specs",
	"Next.js",
	"storefronts",
	"ISR",
	"Core Web Vitals",
	"Shopify",
	"Algolia",
	"Vercel",
] as const;

/** Pillars variant 4: the work words run across the field, then one line per pillar. */
export function PillarsV4({ palette }: { palette: Palette }) {
	return (
		<section className="pv4" id="focus" aria-labelledby="pv4-head">
			<div className="container pv4__top">
				<h2 id="pv4-head">What I work on</h2>
			</div>

			<Ticker words={WORDS} />

			<div className="container">
				<ul className="pv4__pillars">
					<li>
						<p>Coding agents that take a spec to a reviewed pull request, with customer teams at Vercel.</p>
						<Link href={href(palette, "/projects/vercel")}>The work at Vercel</Link>
					</li>
					<li>
						<p>
							Fast Next.js storefronts, and the open-source <span className="nowrap">enterprise-commerce</span>.
						</p>
						<Link href={href(palette, "/projects/enterprise-commerce")}>The enterprise-commerce project</Link>
					</li>
				</ul>
			</div>
		</section>
	);
}
