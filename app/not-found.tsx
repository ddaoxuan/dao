import type { Metadata } from "next";

import { PageBar, Shell } from "./_components/shell";
import { suggestionCandidates } from "./_lib/candidates";
import { Lost } from "./_lost/lost";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
	return (
		<Shell>
			<PageBar />
			<Lost candidates={suggestionCandidates()} />
		</Shell>
	);
}
