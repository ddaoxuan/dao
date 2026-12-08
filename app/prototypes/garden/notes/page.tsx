import type { Metadata } from "next";

import { STAGES, notes } from "../_content";
import { EntryList } from "../_components/EntryList";
import { GrowthTag } from "../_components/GrowthTag";
import { SampleNote } from "../_components/SampleNote";

export const metadata: Metadata = { title: "The garden" };

const stageNotes = {
	seedling: "Rough ideas, written down so I don't lose them.",
	budding: "Tended a few times. Taking shape.",
	evergreen: "Settled. I'd stand behind these today.",
};

export default function GardenIndex() {
	return (
		<div className="max-w-[38rem]">
			<p className="g-hand g-rust text-2xl">notes, in various states of growth</p>
			<h1 className="mt-1 text-[2.4rem] leading-tight font-medium">The garden</h1>
			<p className="g-muted mt-4">
				Short notes that link to each other and to the essays. Each one is marked with how grown it is, and each page
				lists what links to it.
			</p>
			{STAGES.map((stage) => {
				const group = notes.filter((n) => n.stage === stage);
				return (
					<section key={stage} aria-labelledby={`stage-${stage}`} className="g-rule mt-12 border-t border-dashed pt-6">
						<h2 id={`stage-${stage}`} className="flex flex-wrap items-baseline gap-x-3 text-[1.6rem] font-medium">
							<span className="capitalize">{stage}</span>
							<GrowthTag stage={stage} />
						</h2>
						<p className="g-hand g-muted mt-1 text-xl">{stageNotes[stage]}</p>
						<div className="mt-6">
							{group.length > 0 ? (
								<EntryList entries={group} />
							) : (
								<p className="g-muted italic">Nothing at this stage yet.</p>
							)}
						</div>
					</section>
				);
			})}
			<div className="mt-14">
				<SampleNote />
			</div>
		</div>
	);
}
