import type { Metadata } from "next";

import { PageHeader } from "../_components/page-header";
import { notes } from "../_data/notes";
import { formatDate } from "../_data/site";

export const metadata: Metadata = { title: "Field notes" };

export default function FieldNotes() {
	return (
		<>
			<PageHeader eyebrow={`field notes · ${notes.length} entries`} title="Field notes">
				Short lessons from customer engagements. Customers are anonymised, and these entries are
				sample text for the prototype.
			</PageHeader>
			<ol className="grid gap-3 md:grid-cols-2">
				{notes.map((note, i) => (
					<li
						key={note.id}
						style={{ "--fde-i": i } as React.CSSProperties}
						className="fde-card fde-rise flex flex-col rounded-xl border border-white/[0.08] p-5 transition-colors hover:border-white/[0.16]"
					>
						<article className="flex flex-1 flex-col">
							<div className="flex items-center justify-between gap-3 font-mono text-[11px] text-neutral-500">
								<span className="text-sky-300/80">{note.id}</span>
								<time dateTime={note.date}>{formatDate(note.date)}</time>
							</div>
							<h2 className="mt-3 text-lg font-medium leading-snug text-white">{note.title}</h2>
							<p className="mt-2 flex-1 text-pretty text-sm leading-6 text-neutral-400">
								{note.lesson}
							</p>
							<div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-white/[0.06] pt-3 font-mono text-[11px]">
								<span className="mr-1 text-neutral-500">{note.context}</span>
								{note.tags.map((tag) => (
									<span
										key={tag}
										className="rounded-full border border-white/10 px-2 py-0.5 text-neutral-400"
									>
										{tag}
									</span>
								))}
							</div>
						</article>
					</li>
				))}
			</ol>
		</>
	);
}
