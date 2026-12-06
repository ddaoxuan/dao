import Link from "next/link";

import { Container, SampleTag, Section } from "./components/grid";
import { PostList } from "./components/post-list";
import { BASE, formatDate, now, posts, profile, work } from "./content";

export default function EditorialHome() {
	return (
		<>
			<Container>
				<div className="grid grid-cols-1 gap-x-6 gap-y-10 pt-12 pb-20 md:grid-cols-12 md:pt-24 md:pb-32">
					<h1 className="text-[clamp(3.25rem,13vw,11rem)] font-semibold leading-[0.86] tracking-[-0.055em] md:col-span-12">
						Dawid
						<br />
						Dao Xuan<span className="text-[var(--ed-accent)]">.</span>
					</h1>
					<p className="font-mono text-xs uppercase tracking-wider text-neutral-500 md:col-span-3">
						{profile.role}
					</p>
					<p className="max-w-[34ch] text-2xl leading-snug tracking-tight md:col-span-9 md:text-4xl">
						{profile.bio}
					</p>
				</div>
			</Container>

			<Section n="01" label="Writing" id="writing">
				<PostList items={posts.slice(0, 3)} showExcerpt={false} />
				<p className="mt-6 text-sm">
					<Link
						href={`${BASE}/blog`}
						className="underline decoration-1 underline-offset-4 hover:text-[var(--ed-accent)]"
					>
						All writing ({posts.length})
					</Link>
					<span className="ml-3">
						<SampleTag>Sample posts</SampleTag>
					</span>
				</p>
			</Section>

			<Section n="02" label="Now" id="now">
				<p className="flex items-center gap-2 font-mono text-xs text-neutral-500">
					<span
						aria-hidden="true"
						className="inline-block size-2 rounded-full bg-[var(--ed-accent)]"
					/>
					{now.month} · updated{" "}
					<time dateTime={now.updated}>{formatDate(now.updated)}</time>
				</p>
				<p className="mt-4 max-w-[40ch] text-2xl leading-snug tracking-tight md:text-3xl">
					{now.summary}
				</p>
				<p className="mt-6 text-sm">
					<Link
						href={`${BASE}/now`}
						className="underline decoration-1 underline-offset-4 hover:text-[var(--ed-accent)]"
					>
						What I&apos;m doing now
					</Link>
				</p>
			</Section>

			<Section n="03" label="Work" id="work">
				<ol className="border-t border-neutral-300">
					{work.map((role) => (
						<li
							key={`${role.company}-${role.title}`}
							className="grid grid-cols-1 gap-x-6 gap-y-1 border-b border-neutral-300 py-5 sm:grid-cols-9"
						>
							<p className="font-mono text-xs text-neutral-500 sm:col-span-2 sm:pt-1.5">
								{role.period}
							</p>
							<div className="min-w-0 sm:col-span-7">
								<p className="text-xl font-medium leading-tight tracking-tight sm:text-2xl">
									{role.title}
									<span className="text-neutral-400"> / </span>
									{role.company}
									{role.current ? (
										<span className="ml-2 align-middle font-mono text-[10px] uppercase tracking-wider text-[var(--ed-accent)]">
											Current
										</span>
									) : null}
								</p>
								<p className="mt-1 text-sm text-neutral-600">{role.note}</p>
								{role.placeholder ? (
									<p className="mt-2">
										<SampleTag>Placeholder dates</SampleTag>
									</p>
								) : null}
							</div>
						</li>
					))}
				</ol>
			</Section>

			<Section n="04" label="Contact" id="contact">
				<ul className="border-t border-neutral-300">
					{profile.socials.map((s) => (
						<li key={s.label} className="border-b border-neutral-300">
							<a
								href={s.href}
								target="_blank"
								rel="noopener noreferrer"
								className="flex items-baseline justify-between gap-4 py-4 text-2xl tracking-tight hover:text-[var(--ed-accent)] md:text-4xl"
							>
								<span>{s.label}</span>
								<span className="font-mono text-xs text-neutral-500">
									{s.handle}
									<span className="sr-only"> (opens in a new tab)</span>
									<span aria-hidden="true"> ↗</span>
								</span>
							</a>
						</li>
					))}
				</ul>
			</Section>
		</>
	);
}
