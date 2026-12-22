export type Candidate = { slug: string; path: string; title: string; summary?: string };

export function readablePath(pathname: string): string {
	try {
		return decodeURI(pathname);
	} catch {
		return pathname;
	}
}

function lastSegment(pathname: string): string {
	const raw = pathname.split("/").findLast(Boolean) ?? "";
	try {
		return decodeURIComponent(raw).toLowerCase();
	} catch {
		return raw.toLowerCase();
	}
}

const same = (x: string[], y: string[]) => x.length === y.length && x.every((unit, i) => unit === y[i]);

function oneEdit(typed: string[], slug: string[]): boolean {
	if (Math.abs(typed.length - slug.length) > 1) return false;

	let prefix = 0;
	while (prefix < typed.length && typed[prefix] === slug[prefix]) prefix++;

	const a = typed.slice(prefix);
	const b = slug.slice(prefix);
	if (a.length > b.length) return same(a.slice(1), b);
	if (b.length > a.length) return same(b.slice(1), a);
	return same(a.slice(1), b.slice(1)) || (a[0] === b[1] && a[1] === b[0] && same(a.slice(2), b.slice(2)));
}

export function suggest(pathname: string, candidates: Candidate[]): Candidate | null {
	const segment = lastSegment(pathname);
	if (!segment) return null;

	const exact = candidates.find((candidate) => candidate.slug === segment);
	if (exact) return exact;

	const typed = Array.from(segment);
	if (typed.length < 5) return null;

	const near = candidates.filter((candidate) => oneEdit(typed, Array.from(candidate.slug)));
	return near.length === 1 ? near[0] : null;
}
