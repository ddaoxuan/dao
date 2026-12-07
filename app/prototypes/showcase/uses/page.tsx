import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs";
import type { Metadata } from "next";

import { JsonLd, Masthead, Shell } from "../_components/shell";
import { DESK_SLOTS, USES } from "../_data/uses";
import { absolute, paletteFrom, type SearchParams } from "../_lib/site";
import "./uses.css";

const title = "Uses";
const description = "The desk, editor and tools Dawid Daoxuan uses to build AI agents, software factories and Next.js e-commerce.";

export const metadata: Metadata = {
	title,
	description,
	alternates: { canonical: "/prototypes/showcase/uses" },
	openGraph: { title, description, url: "/prototypes/showcase/uses" },
};

export default async function UsesPage({ searchParams }: { searchParams: SearchParams }) {
	const palette = await paletteFrom(searchParams);

	const ld = {
		"@context": "https://schema.org",
		"@type": "WebPage",
		name: "Uses",
		description,
		url: absolute("/uses"),
		about: { "@type": "Person", name: "Dawid Daoxuan" },
		author: { "@type": "Person", name: "Dawid Daoxuan" },
	};

	return (
		<Shell palette={palette} path="/uses">
			<JsonLd data={ld} />
			<Masthead
				palette={palette}
				current="uses"
				title="Uses"
				lead="The desk, the editor and the tools I work with every day."
			/>
			<main id="main">
				<section className="container uses-desk" aria-labelledby="uses-desk-head">
					<h2 id="uses-desk-head" className="uses-head">
						Desk
					</h2>
					<div className="uses-slots">
						{DESK_SLOTS.map((slot, index) => (
							<div
								key={slot.id}
								className={`uses-slot${index === 0 ? " uses-slot--large" : ""}`}
								data-slot={slot.id}
								data-alt={slot.alt}
							>
								<span className="fill">Desk photo to come</span>
							</div>
						))}
					</div>
				</section>

				<section className="container uses-tools" aria-labelledby="uses-tools-head">
					<h2 id="uses-tools-head" className="uses-head">
						Tools
					</h2>
					<Tabs className="tabs uses-tabs" defaultValue={USES[0].id}>
						<TabsList aria-label="Tool categories">
							{USES.map((category) => (
								<TabsTab key={category.id} value={category.id}>
									{category.label}
								</TabsTab>
							))}
						</TabsList>
						{USES.map((category) => (
							<TabsPanel key={category.id} value={category.id} className="uses-panel">
								<ul className="uses-list" aria-label={category.label}>
									{category.items.map((item) =>
										item.kind === "fill" ? (
											<li key={item.text} className="uses-row uses-row--fill">
												<span className="fill">{item.text}</span>
											</li>
										) : (
											<li key={item.name} className="uses-row">
												<h3 className="uses-row__name">{item.name}</h3>
												<p className="uses-row__line">{item.line}</p>
												{item.link ? (
													<a
														className="uses-row__link"
														href={item.link.href}
														target="_blank"
														rel="noopener noreferrer"
													>
														{item.link.label}
													</a>
												) : null}
											</li>
										),
									)}
								</ul>
							</TabsPanel>
						))}
					</Tabs>
				</section>
			</main>
		</Shell>
	);
}
