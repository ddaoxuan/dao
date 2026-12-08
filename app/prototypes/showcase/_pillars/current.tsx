import { Button } from "@ui-sdk/react/button";
import Link from "next/link";

import { href } from "../_lib/site";
import type { Palette } from "../palettes";

const PILLARS = [
	{
		id: "agents",
		title: "AI agents and software factories",
		rows: [
			{ title: "Software factories", line: "Agents that take a spec to a reviewed pull request." },
			{ title: "Agents", line: "Built with customer teams, in their own code." },
			{ title: "Practice", line: "How teams spec, test and review agent work." },
		],
		action: { label: "The work at Vercel", path: "/projects/vercel" },
		read: { label: "Read: what a software factory is", path: "/dump/what-a-software-factory-is" },
	},
	{
		id: "commerce",
		title: "Next.js e-commerce",
		rows: [
			{ title: "Storefronts", line: "Next.js on Shopify and other commerce backends." },
			{ title: "Performance", line: "Core Web Vitals on product and listing pages." },
			{ title: "Moving to Vercel", line: "Migrations, and ISR for large catalogues." },
		],
		action: { label: "enterprise-commerce", path: "/projects/enterprise-commerce" },
		read: { label: "Read: caching a catalogue with ISR", path: "/dump/caching-a-large-catalogue-with-isr" },
	},
];

/** Keeps hyphenated words like "e-commerce" from breaking at the hyphen in display heads. */
function keepHyphenated(text: string) {
	return text.split(" ").map((word, i) => (
		<span key={`${word}-${i}`}>
			{i > 0 ? " " : null}
			{word.includes("-") ? <span className="nowrap">{word}</span> : word}
		</span>
	));
}

export function PillarsCurrent({ palette }: { palette: Palette }) {
	return (
		<section className="pillars" id="focus" aria-label="What I work on">
			<div className="container pillars__grid">
				{PILLARS.map((pillar) => (
					<article key={pillar.id} className="pillar" aria-labelledby={`${pillar.id}-head`}>
				<h2 id={`${pillar.id}-head`}>{keepHyphenated(pillar.title)}</h2>
				<ol className="pillar__rows">
					{pillar.rows.map((row) => (
						<li key={row.title}>
							<h3>{row.title}</h3>
							<p>{row.line}</p>
						</li>
					))}
				</ol>
				<p className="pillar__actions">
					<Button className="button" render={<Link href={href(palette, pillar.action.path)} />}>
						{pillar.action.label}
					</Button>
					<Link className="textlink" href={href(palette, pillar.read.path)}>
						{pillar.read.label}
					</Link>
				</p>
					</article>
				))}
			</div>
		</section>
	);
}
