import type { Block } from "../_data/dump-types";
import { CopyButton } from "./copy-button";

function Heading({ block }: { block: Extract<Block, { type: "h2" | "h3" }> }) {
	const Tag = block.type;
	return (
		<Tag id={block.id} className={`prose-heading prose-${block.type}`}>
			{block.text}
			<a className="prose-anchor" href={`#${block.id}`} aria-label={`Link to this section: ${block.text}`}>
				#
			</a>
		</Tag>
	);
}

function BlockView({ block }: { block: Block }) {
	switch (block.type) {
		case "p":
			return <p>{block.text}</p>;
		case "h2":
		case "h3":
			return <Heading block={block} />;
		case "ul":
			return (
				<ul className="prose-list">
					{block.items.map((item) => (
						<li key={item}>{item}</li>
					))}
				</ul>
			);
		case "ol":
			return (
				<ol className="prose-list">
					{block.items.map((item) => (
						<li key={item}>{item}</li>
					))}
				</ol>
			);
		case "code": {
			const caption = block.filename ?? block.lang;
			return (
				<figure className="prose-code">
					<figcaption className="prose-code__caption">
						<span className="prose-code__file">{caption}</span>
						{block.filename ? <span className="prose-code__lang">{block.lang}</span> : null}
						<CopyButton code={block.code} label={`Copy the code from ${caption}`} />
					</figcaption>
					{/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- tabIndex lets keyboard users scroll a long line sideways. */}
					<pre tabIndex={0} aria-label={`Code: ${caption}`}>
						<code>{block.code}</code>
					</pre>
				</figure>
			);
		}
		case "quote":
			return (
				<blockquote className="prose-quote">
					<p>{block.text}</p>
				</blockquote>
			);
	}
}

export function Blocks({ blocks }: { blocks: Block[] }) {
	return (
		<>
			{blocks.map((block, index) => (
				// Blocks are static content and never reorder.
				<BlockView key={index} block={block} />
			))}
		</>
	);
}
