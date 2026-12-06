import Link from "next/link";
import { Prompt } from "./_components/prompt";
import { PromptLine } from "./_components/prompt-line";
import { link } from "./_components/styles";
import { BASE, lsDate, posts, profile, sections, socials } from "./content";

export default function TerminalHome() {
	const latest = [...posts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);

	return (
		<div className="space-y-5">
			<p className="whitespace-pre-wrap text-neutral-600">Last login: Sun Dec  6 09:41:07 on ttys001</p>

			<section aria-labelledby="whoami">
				<PromptLine command="whoami" />
				<h1 id="whoami" className="mt-1 text-lg font-medium text-neutral-50 sm:text-xl">
					{profile.name}
				</h1>
				<p className="text-neutral-200">
					{profile.role}
					<span className="text-neutral-600"> · </span>
					<span className="text-neutral-400">{profile.location}</span>
				</p>
				<p className="max-w-prose text-neutral-400">{profile.bio}</p>
			</section>

			<section aria-label="Sections">
				<PromptLine command="ls -l ~" />
				<ul className="mt-1">
					{sections.map((section) => (
						<li key={section.id} className="grid grid-cols-[auto_1fr] gap-x-4 sm:grid-cols-[auto_8ch_1fr]">
							<span className="hidden text-neutral-600 sm:inline">drwxr-xr-x</span>
							<Link href={section.href} className={`${link} justify-self-start`}>
								{section.id}/
							</Link>
							<span className="text-neutral-500"># {section.description}</span>
						</li>
					))}
				</ul>
			</section>

			<section aria-label="Latest posts">
				<PromptLine command="ls -t ~/blog | head -3" />
				<ul className="mt-1">
					{latest.map((post) => (
						<li key={post.slug} className="flex flex-col sm:flex-row sm:gap-4">
							<span className="shrink-0 text-neutral-600">{lsDate(post.date)}</span>
							<Link href={`${BASE}/blog/${post.slug}`} className={`${link} self-start`}>
								{post.title}
							</Link>
						</li>
					))}
				</ul>
			</section>

			<section aria-label="Links">
				<PromptLine command="cat ~/.links" />
				<ul className="mt-1">
					{socials.map((social) => (
						<li key={social.id} className="grid grid-cols-[9ch_1fr] gap-x-2">
							<span className="text-neutral-500">{social.id}</span>
							<a
								href={social.href}
								target="_blank"
								rel="noopener noreferrer"
								className={`${link} justify-self-start break-all`}
							>
								{social.handle}
							</a>
						</li>
					))}
				</ul>
			</section>

			<p className="text-neutral-500">
				type <span className="text-neutral-200">help</span> below, or press{" "}
				<kbd className="text-neutral-200">⌘K</kbd> to jump anywhere.
			</p>

			<Prompt />
		</div>
	);
}
