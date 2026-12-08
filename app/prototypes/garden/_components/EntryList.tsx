import Link from "next/link";

import { type Entry, formatDate, hrefFor } from "../_content";
import { GrowthTag } from "./GrowthTag";

/** A list of essays or notes: title, growth tag, date and summary. */
export function EntryList({ entries, showKind = false }: { entries: Entry[]; showKind?: boolean }) {
	return (
		<ul className="space-y-7">
			{entries.map((entry) => (
				<li key={entry.slug}>
					<div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
						<Link href={hrefFor(entry)} className="text-[1.3rem] leading-snug">
							{entry.title}
						</Link>
						<GrowthTag stage={entry.stage} />
					</div>
					<p className="g-muted mt-1">{entry.summary}</p>
					<p className="g-muted mt-0.5 text-[0.95rem] italic">
						{showKind && <>{entry.kind === "essay" ? "Essay" : "Note"}, </>}
						tended <time dateTime={entry.tended}>{formatDate(entry.tended)}</time>
					</p>
				</li>
			))}
		</ul>
	);
}
