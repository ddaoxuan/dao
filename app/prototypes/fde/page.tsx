import { ArrowUpRight, Github, Linkedin, Mail, Twitter } from "lucide-react";
import Link from "next/link";

import { ActivityFeed } from "./_components/activity-feed";
import { BentoCard } from "./_components/bento-card";
import { focusRing } from "./_components/focus";
import { LocalClock } from "./_components/local-clock";
import { NowPlaying } from "./_components/now-playing";
import { StatusPill } from "./_components/status-pill";
import { activity } from "./_data/activity";
import { notes } from "./_data/notes";
import { posts, readingMinutes } from "./_data/posts";
import { BASE_PATH, LOCATION, formatDate, site } from "./_data/site";
import { upcomingTalks } from "./_data/talks";

const socialIcon = { x: Twitter, linkedin: Linkedin, github: Github } as const;

// Placeholder numbers for the prototype.
const stats = [
	{ label: "Engagements", value: "14" },
	{ label: "Median LCP win", value: "-1.2s" },
	{ label: "Years on Next.js", value: "5+" },
];
const weekly = [3, 5, 4, 7, 6, 9, 5, 8, 11, 7, 9, 12];

export default function FdeHome() {
	const latest = posts[0];
	const nextTalk = upcomingTalks[0];
	const weeklyMax = Math.max(...weekly);

	return (
		<div className="grid grid-cols-1 gap-3 md:grid-cols-6 lg:grid-cols-12">
			<BentoCard
				label="Profile"
				index={0}
				className="md:col-span-6 lg:col-span-8 lg:row-span-2"
				meta={
					<StatusPill tone="green" live>
						on site
					</StatusPill>
				}
			>
				<div className="flex flex-1 flex-col justify-between gap-8">
					<div>
						<div className="mb-5 flex flex-wrap gap-2">
							<StatusPill tone="sky">
								{site.role} @ {site.company}
							</StatusPill>
							<StatusPill tone="neutral">{LOCATION.city}</StatusPill>
						</div>
						<h1 className="text-4xl font-semibold tracking-tight text-white sm:text-6xl">
							Hey, I&apos;m Dawid.
						</h1>
						<p className="mt-4 max-w-xl text-pretty text-lg text-neutral-300">
							{site.bio}
						</p>
						<p className="mt-3 max-w-xl text-pretty text-neutral-500">{site.longBio}</p>
					</div>
					<ul className="flex flex-wrap gap-2">
						{site.socials.map((s) => {
							const Icon = socialIcon[s.id];
							return (
								<li key={s.id}>
									<a
										href={s.href}
										target="_blank"
										rel="noopener noreferrer"
										className={`group inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-neutral-200 transition-colors hover:border-white/25 hover:bg-white/[0.07] hover:text-white ${focusRing}`}
									>
										<Icon aria-hidden="true" className="size-4" />
										{s.label}
										<ArrowUpRight
											aria-hidden="true"
											className="size-3.5 text-neutral-500 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white"
										/>
									</a>
								</li>
							);
						})}
					</ul>
				</div>
			</BentoCard>

			<BentoCard
				label={`Local time · ${LOCATION.city}`}
				index={1}
				className="md:col-span-3 lg:col-span-4"
			>
				<LocalClock />
			</BentoCard>

			<BentoCard
				label="Now playing"
				index={2}
				className="md:col-span-3 lg:col-span-4"
				meta={<StatusPill tone="neutral">placeholder</StatusPill>}
			>
				<NowPlaying />
			</BentoCard>

			<BentoCard
				label="Deploy log"
				index={3}
				className="md:col-span-6 lg:col-span-7 lg:row-span-2"
				meta={
					<StatusPill tone="amber" live>
						1 building
					</StatusPill>
				}
			>
				<ActivityFeed items={activity} />
			</BentoCard>

			<BentoCard
				label="Latest post"
				index={4}
				className="md:col-span-3 lg:col-span-5"
				meta={
					<span className="font-mono text-[11px] text-neutral-500">
						{formatDate(latest.date)}
					</span>
				}
			>
				<Link
					href={`${BASE_PATH}/blog/${latest.slug}`}
					className={`group -m-2 flex flex-1 flex-col justify-between gap-4 rounded-lg p-2 ${focusRing}`}
				>
					<div>
						<h3 className="text-lg font-medium leading-snug text-white group-hover:underline group-hover:decoration-white/30 group-hover:underline-offset-4">
							{latest.title}
						</h3>
						<p className="mt-2 text-sm text-neutral-400">{latest.summary}</p>
					</div>
					<span className="inline-flex items-center gap-1 font-mono text-[12px] text-sky-300">
						Read · {readingMinutes(latest)} min
						<ArrowUpRight aria-hidden="true" className="size-3.5" />
					</span>
				</Link>
			</BentoCard>

			<BentoCard label="Field stats" index={5} className="md:col-span-3 lg:col-span-5">
				<dl className="grid grid-cols-3 gap-3">
					{stats.map((s) => (
						<div key={s.label}>
							<dt className="text-[11px] text-neutral-500">{s.label}</dt>
							<dd className="mt-1 font-mono text-xl text-white tabular-nums">{s.value}</dd>
						</div>
					))}
				</dl>
				<div
					role="img"
					aria-label="Placeholder chart: customer pull requests merged per week over 12 weeks, trending up"
					className="mt-5 flex h-12 items-end gap-1"
				>
					{weekly.map((v, i) => (
						<span
							key={i}
							className="flex-1 rounded-sm bg-gradient-to-t from-sky-500/30 to-sky-300/80"
							style={{ height: `${(v / weeklyMax) * 100}%` }}
						/>
					))}
				</div>
				<p className="mt-2 font-mono text-[11px] text-neutral-600">PRs merged / week · placeholder</p>
			</BentoCard>

			<BentoCard
				label="Field notes"
				index={6}
				className="md:col-span-3 lg:col-span-6"
				meta={
					<Link
						href={`${BASE_PATH}/notes`}
						className={`rounded font-mono text-[11px] text-neutral-400 hover:text-white ${focusRing}`}
					>
						All {notes.length} →
					</Link>
				}
			>
				<ul className="flex flex-col divide-y divide-white/[0.06]">
					{notes.slice(0, 3).map((n) => (
						<li key={n.id} className="flex gap-3 py-2.5 first:pt-0 last:pb-0">
							<span className="font-mono text-[11px] leading-6 text-neutral-600">{n.id}</span>
							<span className="text-sm leading-6 text-neutral-300">{n.title}</span>
						</li>
					))}
				</ul>
			</BentoCard>

			<BentoCard
				label="Next talk"
				index={7}
				className="md:col-span-3 lg:col-span-6"
				meta={
					<Link
						href={`${BASE_PATH}/talks`}
						className={`rounded font-mono text-[11px] text-neutral-400 hover:text-white ${focusRing}`}
					>
						Talks →
					</Link>
				}
			>
				<div className="flex flex-1 flex-col justify-between gap-4">
					{nextTalk ? (
						<div>
							<div className="mb-2 flex flex-wrap items-center gap-2">
								<StatusPill tone="sky">{nextTalk.kind}</StatusPill>
								<span className="font-mono text-[11px] text-neutral-500">
									{formatDate(nextTalk.date)} · {nextTalk.city}
								</span>
							</div>
							<p className="font-medium text-white">{nextTalk.title}</p>
							<p className="text-sm text-neutral-500">{nextTalk.event}</p>
						</div>
					) : (
						<p className="text-sm text-neutral-400">Nothing booked yet.</p>
					)}
					<a
						href={site.bookChatHref}
						className={`inline-flex w-fit items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-medium text-black transition-colors hover:bg-neutral-200 ${focusRing}`}
					>
						<Mail aria-hidden="true" className="size-4" />
						Book a chat
					</a>
				</div>
			</BentoCard>
		</div>
	);
}
