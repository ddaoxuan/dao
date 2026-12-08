import Link from "next/link";

import { BASE, books, essays, notes, recentlyTended } from "./_content";
import { EntryList } from "./_components/EntryList";
import { SampleNote } from "./_components/SampleNote";

const socials = [
	{ label: "X", handle: "where I think out loud", href: "https://go.daoxuan.dev/x?utm_source=website" },
	{ label: "LinkedIn", handle: "the formal version", href: "https://go.daoxuan.dev/linkedin?utm_source=website" },
	{ label: "GitHub", handle: "where the code lives", href: "https://go.daoxuan.dev/github?utm_source=website" },
];

const paths = [
	{ href: `${BASE}/blog`, label: "Blog", note: `${essays.length} essays, finished enough to share` },
	{ href: `${BASE}/notes`, label: "Garden", note: `${notes.length} notes, from seedling to evergreen` },
	{ href: `${BASE}/bookshelf`, label: "Bookshelf", note: `${books.length} books and what I took from them` },
];

export default function GardenHome() {
	return (
		<div className="max-w-[38rem]">
			<p className="g-hand g-rust text-2xl">hello, and welcome in</p>
			<h1 className="mt-1 text-[2.4rem] leading-tight font-medium sm:text-[3rem]">I&apos;m Dawid Dao Xuan</h1>
			<div className="g-prose mt-6">
				<p>
					Forward Deployed Engineer at Vercel; 5+ years building high-performance e-commerce storefronts with
					Next.js.
				</p>
				<p>
					This is my notebook. Some of it is finished essays. Most of it is notes that grow as I learn, about caching,
					rendering and the teams I build with. Wander about.
				</p>
			</div>

			<ul className="mt-6 space-y-1" aria-label="Elsewhere">
				{socials.map((s) => (
					<li key={s.label}>
						<a href={s.href} target="_blank" rel="noopener noreferrer">
							{s.label}
						</a>{" "}
						<span className="g-hand g-muted text-xl">{s.handle}</span>
					</li>
				))}
			</ul>

			<section aria-labelledby="wander" className="mt-14">
				<h2 id="wander" className="text-[1.6rem] font-medium">
					Where to wander
				</h2>
				<ul className="mt-4 grid gap-4 sm:grid-cols-3">
					{paths.map((p) => (
						<li key={p.href} className="g-rule border-t pt-3">
							<Link href={p.href} className="text-[1.35rem]">
								{p.label}
							</Link>
							<p className="g-hand g-muted mt-1 text-xl">{p.note}</p>
						</li>
					))}
				</ul>
			</section>

			<section aria-labelledby="recent" className="mt-14">
				<h2 id="recent" className="text-[1.6rem] font-medium">
					Recently tended
				</h2>
				<div className="mt-5">
					<EntryList entries={recentlyTended} showKind />
				</div>
			</section>

			<div className="mt-14">
				<SampleNote />
			</div>
		</div>
	);
}
