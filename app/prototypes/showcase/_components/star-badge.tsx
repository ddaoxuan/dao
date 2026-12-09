import type { ProjectEntry } from "../_data/types";

type Stars = NonNullable<ProjectEntry["stars"]>;

/** "708 stars on GitHub": the one phrase the badge, its accessible name and the Markdown share. */
export function starsPhrase(stars: Stars): string {
	return `${stars.count.toLocaleString("en-GB")} stars on GitHub`;
}

/**
 * A repo's GitHub star count: a star, the number and a quiet "GitHub". It links to the repo in a
 * new tab, except inside a row that is already a link, where it renders as a plain span.
 */
export function StarBadge({ stars, link = true }: { stars: Stars; link?: boolean }) {
	const inner = (
		<>
			<svg className="stars__icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
				<path d="M8 1.2l1.93 4.06 4.45.56-3.27 3.07.84 4.41L8 11.14 4.05 13.3l.84-4.41L1.62 5.82l4.45-.56z" />
			</svg>
			<span className="stars__count">{stars.count.toLocaleString("en-GB")}</span>
			<span className="stars__label">GitHub</span>
		</>
	);
	const label = `${starsPhrase(stars)}: ${stars.repo}`;
	return link ? (
		<a className="stars" href={stars.href} target="_blank" rel="noopener noreferrer" aria-label={label}>
			{inner}
		</a>
	) : (
		<span className="stars" role="img" aria-label={starsPhrase(stars)}>
			{inner}
		</span>
	);
}
