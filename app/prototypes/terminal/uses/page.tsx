import type { Metadata } from "next";
import { PromptLine } from "../_components/prompt-line";
import { uses } from "../content";

export const metadata: Metadata = {
	title: "uses",
	description: "Hardware, editor and stack I use day to day.",
};

export default function UsesPage() {
	return (
		<div>
			<PromptLine command="cat ~/.config/uses.toml" />
			<h1 className="sr-only">Uses</h1>
			<p className="mt-3 text-neutral-500"># what I work with. placeholder list for the prototype.</p>

			<div className="mt-4 space-y-6">
				{uses.map((group) => (
					<section key={group.id} aria-labelledby={`uses-${group.id}`}>
						<h2 id={`uses-${group.id}`} className="text-neutral-100">
							<span className="text-neutral-600">[</span>
							{group.id}
							<span className="text-neutral-600">]</span>
						</h2>
						<dl className="mt-1 grid grid-cols-1 sm:grid-cols-[11ch_minmax(0,1fr)] sm:gap-x-2">
							{group.items.map((item) => (
								<div key={item.key} className="contents">
									<dt className="text-neutral-400">
										{item.key}
										<span className="text-neutral-600 sm:hidden"> =</span>
									</dt>
									<dd className="mb-2 break-words pl-4 sm:mb-0 sm:pl-0">
										<span aria-hidden="true" className="hidden text-neutral-600 sm:inline">
											={" "}
										</span>
										<span className="text-emerald-300/90">&quot;{item.value}&quot;</span>
										{item.note ? <span className="text-neutral-600"> # {item.note}</span> : null}
									</dd>
								</div>
							))}
						</dl>
					</section>
				))}
			</div>
		</div>
	);
}
