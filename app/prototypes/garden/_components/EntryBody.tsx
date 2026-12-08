import type { Block } from "../_content";
import { InlineText } from "./InlineText";

function BlockView({ block }: { block: Block }) {
	switch (block.type) {
		case "paragraph":
			return (
				<p>
					<InlineText text={block.text} />
				</p>
			);
		case "heading":
			return <h2>{block.text}</h2>;
		case "code":
			return (
				<figure className="g-code">
					<figcaption className="g-code-lang">{block.language}</figcaption>
					<pre tabIndex={0} aria-label={`${block.language} code sample`}>
						<code>{block.code}</code>
					</pre>
				</figure>
			);
		case "quote":
			return (
				<figure>
					<blockquote>
						<p>
							<InlineText text={block.text} />
						</p>
					</blockquote>
					{block.cite && <figcaption className="g-hand g-muted mt-1 text-xl">~ {block.cite}</figcaption>}
				</figure>
			);
		case "list":
			return (
				<ul>
					{block.items.map((item) => (
						<li key={item}>
							<InlineText text={item} />
						</li>
					))}
				</ul>
			);
		case "margin":
			return (
				<aside className="g-margin" aria-label="Margin note">
					<InlineText text={block.text} />
				</aside>
			);
	}
}

export function EntryBody({ body }: { body: Block[] }) {
	return (
		<div className="g-prose">
			{body.map((block, i) => (
				<BlockView key={i} block={block} />
			))}
		</div>
	);
}
