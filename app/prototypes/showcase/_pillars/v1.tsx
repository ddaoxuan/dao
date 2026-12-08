import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";

import commerceShot from "../_images/commerce.jpg";
import { href } from "../_lib/site";
import type { Palette } from "../palettes";
import { FactoryFlow } from "./factory-flow";

import "./v1.css";

/** Callouts over the storefront screenshot, in % of the image: a ring on the target, a line down to the label. */
const CALLOUTS = [
	{ label: "Catalogue: Shopify", x: "24%", y: "6.6%", len: "22%", align: "start" },
	{ label: "Search: Algolia", x: "80%", y: "6.8%", len: "11%", align: "end" },
] as const;

/** Pillars variant 1, "Diagram": two unequal pillars, each carried by a picture. */
export function PillarsV1({ palette }: { palette: Palette }) {
	return (
		<section className="pv1" id="focus" aria-label="What I work on">
			<div className="container pv1-grid">
				<article className="pv1-pillar pv1-pillar--agents" aria-labelledby="pv1-agents">
					<h2 id="pv1-agents">Agents and software factories</h2>
					<div className="pv1-visual pv1-visual--flow">
						<FactoryFlow />
					</div>
					<p className="pv1-caption">Coding agents take a spec to a pull request; a person decides what merges.</p>
					<p className="pv1-link">
						<Link href={href(palette, "/projects/vercel")}>With customer teams at Vercel</Link>
					</p>
				</article>

				<article className="pv1-pillar pv1-pillar--commerce" aria-labelledby="pv1-commerce">
					<h2 id="pv1-commerce">Next.js commerce</h2>
					<figure className="pv1-visual pv1-shot">
						<Image
							src={commerceShot}
							alt="The enterprise-commerce demo storefront: a header with categories and search, a sale bar and a kayak hero."
							sizes="(max-width: 60rem) 92vw, 560px"
							placeholder="blur"
						/>
						{CALLOUTS.map((c) => (
							<span
								key={c.label}
								className={`pv1-callout pv1-callout--${c.align}`}
								style={{ "--x": c.x, "--y": c.y, "--len": c.len } as CSSProperties}
							>
								<span className="pv1-callout__label">{c.label}</span>
							</span>
						))}
					</figure>
					<p className="pv1-caption">Blazity/enterprise-commerce. Second largest contributor.</p>
					<p className="pv1-link">
						<Link href={href(palette, "/projects/enterprise-commerce")}>The enterprise-commerce storefront</Link>
					</p>
				</article>
			</div>
		</section>
	);
}
