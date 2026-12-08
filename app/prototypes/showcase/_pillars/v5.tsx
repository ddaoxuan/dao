import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";

import commerceShot from "../_images/commerce.jpg";
import { href } from "../_lib/site";
import type { Palette } from "../palettes";

import "./v5.css";

/** An illustrative software-factory run: one task from spec to a pull request waiting for review. */
const LOG: { who: string; text: string; strong?: boolean }[] = [
	{ who: "$", text: "factory run task/add-size-guide-link" },
	{ who: "agent:", text: "reading spec" },
	{ who: "agent:", text: "planned 2 changes" },
	{ who: "agent:", text: "reading components/size-picker.tsx" },
	{ who: "agent:", text: "edited components/size-picker.tsx" },
	{ who: "agent:", text: "added a test" },
	{ who: "checks:", text: "pnpm typecheck ✓" },
	{ who: "checks:", text: "pnpm lint ✓" },
	{ who: "checks:", text: "pnpm test ✓" },
	{ who: "pr:", text: "opened #123" },
	{ who: "ci:", text: "preview deployment ready" },
	{ who: "review:", text: "waiting for a person", strong: true },
];

/** Pillars variant 5, "Asymmetric media": a wide storefront tile beside a tall agent run log. */
export function PillarsV5({ palette }: { palette: Palette }) {
	return (
		<section className="pv5" id="focus" aria-label="What I work on">
			<div className="container pv5-grid">
				<article className="pv5-item pv5-item--commerce" aria-labelledby="pv5-commerce">
					<figure className="pv5-shot">
						<Image
							src={commerceShot}
							alt="The enterprise-commerce demo storefront: a header with categories and search, a sale bar and a kayak hero."
							sizes="(max-width: 60rem) 92vw, 880px"
							placeholder="blur"
						/>
					</figure>
					<div className="pv5-text">
						<h2 id="pv5-commerce">Next.js commerce</h2>
						<p>Blazity/enterprise-commerce. Second largest contributor.</p>
						<Link href={href(palette, "/projects/enterprise-commerce")}>The enterprise-commerce storefront</Link>
					</div>
				</article>

				<article className="pv5-item pv5-item--agents" aria-labelledby="pv5-agents">
					<figure className="pv5-term">
						<pre className="pv5-log">
							<code>
								{LOG.map((line, i) => (
									<span
										key={`${line.who}-${line.text}`}
										className={`pv5-line${line.strong ? " pv5-line--strong" : ""}`}
										style={{ "--i": i } as CSSProperties}
									>
										<span className="pv5-who">{line.who}</span> {line.text}
									</span>
								))}
							</code>
						</pre>
						<figcaption className="pv5-note">Illustrative</figcaption>
					</figure>
					<div className="pv5-text">
						<h2 id="pv5-agents">Software factories</h2>
						<p>A spec in, a reviewed pull request out.</p>
						<Link href={href(palette, "/projects/vercel")}>With customer teams at Vercel</Link>
					</div>
				</article>
			</div>
		</section>
	);
}
