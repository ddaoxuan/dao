import type { Metadata } from "next";

import { Container, SampleTag } from "../components/grid";
import { formatDate, now, pad } from "../content";

export const metadata: Metadata = { title: "Now" };

export default function NowPage() {
	return (
		<Container>
			<div className="grid grid-cols-1 gap-x-6 gap-y-8 pt-12 pb-24 md:grid-cols-12 md:pt-24">
				<div className="md:col-span-3">
					<p className="font-mono text-sm text-[var(--ed-accent)]">02</p>
					<p className="mt-2 flex items-center gap-2 font-mono text-xs text-neutral-500">
						<span
							aria-hidden="true"
							className="inline-block size-2 rounded-full bg-[var(--ed-accent)]"
						/>
						Updated <time dateTime={now.updated}>{formatDate(now.updated)}</time>
					</p>
					<p className="mt-3">
						<SampleTag>Sample entries</SampleTag>
					</p>
				</div>
				<div className="min-w-0 md:col-span-9">
					<h1 className="text-[clamp(3.25rem,11vw,9rem)] font-semibold leading-[0.88] tracking-[-0.055em]">
						Now
					</h1>
					<p className="mt-4 font-mono text-sm uppercase tracking-wider">
						{now.month}
					</p>
					<p className="mt-6 max-w-[40ch] text-2xl leading-snug tracking-tight md:text-3xl">
						{now.summary}
					</p>
					<ol className="mt-12 border-t border-black">
						{now.items.map((item, i) => (
							<li
								key={item.label}
								className="grid grid-cols-[2.5rem_1fr] gap-x-4 gap-y-1 border-b border-neutral-300 py-5 sm:grid-cols-[3rem_10rem_1fr]"
							>
								<span className="font-mono text-sm text-[var(--ed-accent)]">
									{pad(i + 1)}
								</span>
								<h2 className="font-medium">{item.label}</h2>
								<p className="col-start-2 max-w-prose text-neutral-700 sm:col-start-3 sm:row-start-1">
									{item.text}
								</p>
							</li>
						))}
					</ol>
					<p className="mt-6 text-xs text-neutral-500">
						A /now page lists what I&apos;m focused on this month.
					</p>
				</div>
			</div>
		</Container>
	);
}
