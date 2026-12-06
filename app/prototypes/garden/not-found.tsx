import Link from "next/link";

import { BASE } from "./_content";

export default function GardenNotFound() {
	return (
		<div className="max-w-[38rem]">
			<p className="g-hand g-rust text-2xl">nothing planted here</p>
			<h1 className="mt-1 text-[2.1rem] leading-tight font-medium">This page hasn&apos;t grown yet</h1>
			<p className="mt-4">
				The link may point at a note I haven&apos;t written. Try the <Link href={`${BASE}/notes`}>garden</Link> or the{" "}
				<Link href={`${BASE}/blog`}>essays</Link>.
			</p>
		</div>
	);
}
