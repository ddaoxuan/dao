import Link from "next/link";

import { getEntry, hrefFor } from "../_content";
import { parseInline } from "../_content/links";

export function InlineText({ text }: { text: string }) {
	return parseInline(text).map((token, i) => {
		switch (token.type) {
			case "text":
				return token.text;
			case "em":
				return <em key={i}>{token.text}</em>;
			case "code":
				return <code key={i}>{token.text}</code>;
			case "footnote":
				return (
					<sup key={i} className="g-fnref">
						<a id={`fnref-${token.n}`} href={`#fn-${token.n}`} aria-label={`Footnote ${token.n}`}>
							{token.n}
						</a>
					</sup>
				);
			case "link": {
				const target = getEntry(token.slug);
				return (
					<Link key={i} href={hrefFor(target)}>
						{token.label ?? target.title}
					</Link>
				);
			}
		}
	});
}
