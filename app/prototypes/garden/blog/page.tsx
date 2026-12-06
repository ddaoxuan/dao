import type { Metadata } from "next";

import { essays } from "../_content";
import { EntryList } from "../_components/EntryList";
import { SampleNote } from "../_components/SampleNote";

export const metadata: Metadata = { title: "Essays" };

export default function BlogIndex() {
	return (
		<div className="max-w-[38rem]">
			<p className="g-hand g-rust text-2xl">the longer pieces</p>
			<h1 className="mt-1 text-[2.4rem] leading-tight font-medium">Essays</h1>
			<p className="g-muted mt-4">
				Longer writing about storefronts, caching and the work of a forward deployed engineer. Essays grow too, so each
				one carries its stage.
			</p>
			<div className="mt-10">
				<EntryList entries={essays} />
			</div>
			<div className="mt-14">
				<SampleNote />
			</div>
		</div>
	);
}
