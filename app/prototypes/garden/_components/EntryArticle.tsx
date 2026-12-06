import Link from "next/link";

import { type Entry, backlinksTo, formatDate, hrefFor } from "../_content";
import { EntryBody } from "./EntryBody";
import { GrowthTag } from "./GrowthTag";
import { InlineText } from "./InlineText";
import { SampleNote } from "./SampleNote";

/** The page for one essay or note: header, body, footnotes and "Linked from". */
export function EntryArticle({ entry }: { entry: Entry }) {
	const linkedFrom = backlinksTo(entry.slug);
	return (
		<article className="max-w-[38rem]">
			<header className="mb-10">
				<p className="g-hand g-rust text-2xl">{entry.kind === "essay" ? "an essay" : "a note from the garden"}</p>
				<h1 className="mt-1 text-[2.1rem] leading-tight font-medium sm:text-[2.6rem]">{entry.title}</h1>
				<div className="g-muted mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-[0.95rem] italic">
					<GrowthTag stage={entry.stage} />
					<span>
						planted <time dateTime={entry.planted}>{formatDate(entry.planted)}</time>
					</span>
					<span>
						last tended <time dateTime={entry.tended}>{formatDate(entry.tended)}</time>
					</span>
				</div>
			</header>

			<EntryBody body={entry.body} />

			{entry.footnotes.length > 0 && (
				<section aria-labelledby="footnotes" className="g-rule mt-12 border-t border-dashed pt-6 text-[0.95rem]">
					<h2 id="footnotes" className="g-hand g-rust text-2xl">
						Footnotes
					</h2>
					<ol className="mt-3 list-decimal space-y-2 pl-6">
						{entry.footnotes.map((text, i) => (
							<li key={i} id={`fn-${i + 1}`} className="scroll-mt-6">
								<InlineText text={text} />{" "}
								<a href={`#fnref-${i + 1}`} aria-label={`Back to reference ${i + 1}`}>
									↩
								</a>
							</li>
						))}
					</ol>
				</section>
			)}

			<section aria-labelledby="linked-from" className="g-rule mt-12 border-t border-dashed pt-6">
				<h2 id="linked-from" className="g-hand g-green text-2xl">
					Linked from
				</h2>
				{linkedFrom.length === 0 ? (
					<p className="g-muted mt-2 italic">Nothing links here yet. It is a quiet corner of the garden.</p>
				) : (
					<ul className="mt-3 space-y-3">
						{linkedFrom.map((source) => (
							<li key={source.slug}>
								<Link href={hrefFor(source)}>{source.title}</Link>{" "}
								<span className="g-muted text-[0.95rem] italic">
									{source.kind === "essay" ? "essay" : "note"}, {formatDate(source.tended)}
								</span>
							</li>
						))}
					</ul>
				)}
			</section>

			<div className="mt-12">
				<SampleNote />
			</div>
		</article>
	);
}
