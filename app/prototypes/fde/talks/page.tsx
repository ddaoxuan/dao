import { CalendarDays, Mail, MapPin, Mic, Users } from "lucide-react";
import type { Metadata } from "next";

import { focusRing } from "../_components/focus";
import { PageHeader } from "../_components/page-header";
import { StatusPill } from "../_components/status-pill";
import { formatDate, site } from "../_data/site";
import { pastTalks, upcomingTalks, type Talk } from "../_data/talks";

export const metadata: Metadata = { title: "Talks" };

function TalkRow({ talk }: { talk: Talk }) {
	const Icon = talk.kind === "workshop" ? Users : Mic;
	return (
		<li className="fde-card grid gap-4 rounded-xl border border-white/[0.08] p-5 sm:grid-cols-[auto_1fr]">
			<span
				aria-hidden="true"
				className="grid size-10 place-items-center rounded-lg border border-white/10 bg-white/[0.03] text-neutral-300"
			>
				<Icon className="size-4" />
			</span>
			<div className="min-w-0">
				<div className="flex flex-wrap items-center gap-2">
					<StatusPill tone={talk.status === "upcoming" ? "green" : "neutral"}>
						{talk.status}
					</StatusPill>
					<StatusPill tone="sky">{talk.kind}</StatusPill>
					<span className="font-mono text-[11px] text-neutral-500">{talk.duration}</span>
				</div>
				<h3 className="mt-3 text-lg font-medium text-white">{talk.title}</h3>
				<p className="mt-1.5 text-pretty text-sm leading-6 text-neutral-400">{talk.abstract}</p>
				<div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[12px] text-neutral-500">
					<span className="inline-flex items-center gap-1.5">
						<CalendarDays aria-hidden="true" className="size-3.5" />
						<time dateTime={talk.date}>{formatDate(talk.date)}</time>
					</span>
					<span className="inline-flex items-center gap-1.5">
						<MapPin aria-hidden="true" className="size-3.5" />
						{talk.event}, {talk.city}
					</span>
				</div>
			</div>
		</li>
	);
}

export default function Talks() {
	return (
		<>
			<PageHeader eyebrow="talks & workshops" title="Talks and workshops">
				Talks on storefront performance and caching, and hands-on workshops for engineering and
				product teams. Sample entries for this prototype.
			</PageHeader>

			<section
				aria-labelledby="book-chat"
				className="fde-rise relative mb-12 overflow-hidden rounded-xl border border-sky-400/20 bg-gradient-to-br from-sky-400/[0.08] via-transparent to-emerald-400/[0.06] p-6 sm:flex sm:items-center sm:justify-between sm:gap-8"
			>
				<div>
					<StatusPill tone="green" live>
						taking requests
					</StatusPill>
					<h2 id="book-chat" className="mt-3 text-xl font-semibold text-white">
						Want a talk, a workshop or a second pair of eyes?
					</h2>
					<p className="mt-1.5 max-w-xl text-sm text-neutral-400">
						Meetups, internal enablement sessions, or 30 minutes on your storefront&apos;s Core
						Web Vitals.
					</p>
				</div>
				<a
					href={site.bookChatHref}
					className={`mt-5 inline-flex shrink-0 items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-medium text-black transition-colors hover:bg-neutral-200 sm:mt-0 ${focusRing}`}
				>
					<Mail aria-hidden="true" className="size-4" />
					Book a chat
				</a>
			</section>

			<section aria-labelledby="upcoming" className="mb-12">
				<h2
					id="upcoming"
					className="mb-4 font-mono text-[11px] uppercase tracking-[0.14em] text-neutral-500"
				>
					Upcoming · {upcomingTalks.length}
				</h2>
				<ol className="flex flex-col gap-3">
					{upcomingTalks.map((t) => (
						<TalkRow key={t.id} talk={t} />
					))}
				</ol>
			</section>

			<section aria-labelledby="past">
				<h2
					id="past"
					className="mb-4 font-mono text-[11px] uppercase tracking-[0.14em] text-neutral-500"
				>
					Past · {pastTalks.length}
				</h2>
				<ol className="flex flex-col gap-3">
					{pastTalks.map((t) => (
						<TalkRow key={t.id} talk={t} />
					))}
				</ol>
			</section>
		</>
	);
}
