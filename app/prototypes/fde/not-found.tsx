import Link from "next/link";

import { focusRing } from "./_components/focus";
import { StatusPill } from "./_components/status-pill";
import { BASE_PATH } from "./_data/site";

export default function FdeNotFound() {
	return (
		<div className="mx-auto max-w-xl py-16 font-mono text-sm">
			<StatusPill tone="red">404 · not found</StatusPill>
			<h1 className="mt-4 font-sans text-3xl font-semibold tracking-tight text-white">
				Nothing deployed at this path.
			</h1>
			<pre className="mt-6 overflow-x-auto rounded-xl border border-white/[0.08] bg-[#0a0a0a] p-4 text-[12px] leading-relaxed text-neutral-400">
				{`> resolve route\n  no matching page\n> suggestion\n  check the blog index`}
			</pre>
			<Link
				href={`${BASE_PATH}/blog`}
				className={`mt-6 inline-flex rounded-lg border border-white/10 px-3 py-2 text-neutral-200 hover:border-white/25 hover:text-white ${focusRing}`}
			>
				Back to the blog
			</Link>
		</div>
	);
}
