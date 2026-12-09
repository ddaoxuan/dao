import type { DumpEntry } from "../_data/dump-types";
import { projectBySlug } from "../_data/projects";
import type { Frame } from "../_lib/site";

/**
 * Frame 4 marginalia: small notes set in the left margin beside a row. Every note quotes a fact
 * already in `_data`, never a new one. They repeat what the entry's own page says, so they are
 * hidden from assistive tech. Rendered only when `?frame=4`.
 */

/** Which fact each project's margin note quotes. Projects not listed get no note. */
const PROJECT_NOTE_TERM: Record<string, string> = {
	smakiazjisiemianowice: "Ownership",
};

function Note({ term, detail }: { term: string; detail?: string }) {
	return (
		<aside className="margin-note" aria-hidden="true">
			<span className="margin-note__term">{term}</span>
			{detail ? <span className="margin-note__detail">{detail}</span> : null}
		</aside>
	);
}

/** A project's fact beside its row on /projects. */
export function ProjectMarginNote({ frame, slug }: { frame: Frame; slug: string }) {
	if (frame !== "4") return null;
	const stars = projectBySlug(slug)?.stars;
	if (stars) return <Note term="GitHub stars" detail={stars.count.toLocaleString("en-GB")} />;
	const term = PROJECT_NOTE_TERM[slug];
	const fact = term ? projectBySlug(slug)?.facts.find((f) => f.term === term) : undefined;
	return fact ? <Note term={fact.term} detail={fact.detail} /> : null;
}

/** Where a dump entry was published, beside entries that live on another site. */
export function SourceMarginNote({ frame, entry }: { frame: Frame; entry: DumpEntry }) {
	if (frame !== "4" || !entry.external) return null;
	const { site, series } = entry.external;
	return <Note term={`Published on ${site}`} detail={series ? `In ${series}` : undefined} />;
}
