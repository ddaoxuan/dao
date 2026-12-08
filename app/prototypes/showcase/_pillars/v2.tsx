import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs";
import Image from "next/image";
import Link from "next/link";

import commerceShot from "../_images/commerce.jpg";
import { href } from "../_lib/site";
import type { Palette } from "../palettes";
import { FactoryFlow } from "./factory-flow";

import "./v2.css";

/**
 * Pillars variant 2, "Tabs": one stage, two views. Agents renders on the server (defaultValue),
 * and both panels share one fixed-ratio visual box and a reserved text block, so switching never shifts the page.
 */
export function PillarsV2({ palette }: { palette: Palette }) {
	return (
		<section className="pv2" id="focus" aria-labelledby="pv2-head">
			<div className="container">
				<Tabs defaultValue="agents" className="pv2-tabs">
					<div className="pv2-head">
						<h2 id="pv2-head">What I work on</h2>
						<TabsList className="pv2-list" aria-label="Focus">
							<TabsIndicator className="pv2-indicator" />
							<TabsTab className="pv2-tab" value="agents">
								Agents
							</TabsTab>
							<TabsTab className="pv2-tab" value="commerce">
								Commerce
							</TabsTab>
						</TabsList>
					</div>

					<TabsPanel className="pv2-panel" value="agents">
						<div className="pv2-visual pv2-visual--flow">
							<FactoryFlow className="flow--fill" />
						</div>
						<div className="pv2-text">
							<p>
								With customer teams at Vercel, I build software factories: coding agents take a spec to a pull
								request, and a person reviews what merges.
							</p>
							<Link href={href(palette, "/projects/vercel")}>The work at Vercel</Link>
						</div>
					</TabsPanel>

					<TabsPanel className="pv2-panel" value="commerce">
						<div className="pv2-visual pv2-visual--shot">
							<Image
								src={commerceShot}
								alt="The enterprise-commerce demo storefront: a header with categories and search, a sale bar and a kayak hero."
								sizes="(max-width: 60rem) 92vw, 860px"
								placeholder="blur"
							/>
						</div>
						<div className="pv2-text">
							<p>
								I help maintain <span className="nowrap">Blazity/enterprise-commerce</span>, an open-source Next.js storefront on Shopify and
								Algolia.
							</p>
							<Link href={href(palette, "/projects/enterprise-commerce")}>The enterprise-commerce storefront</Link>
						</div>
					</TabsPanel>
				</Tabs>
			</div>
		</section>
	);
}
