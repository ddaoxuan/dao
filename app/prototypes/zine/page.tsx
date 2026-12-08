import { ArrowRight, Github, Linkedin, Twitter } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { PostCard } from "./_components/post-card";
import { SayHi } from "./_components/say-hi";
import { button, card, colors, display, Marquee, PlaceholderNote, Sticker, type ZineColor } from "./_components/ui";
import { guestbookEntries } from "./_data/guestbook";
import { posts } from "./_data/posts";
import { ZINE_BASE, profile, type SocialNetwork, socialLinks } from "./_data/profile";
import { projects } from "./_data/projects";

export const metadata: Metadata = {
	title: { absolute: `${profile.fullName} · The Zine` },
	description: `${profile.role}. ${profile.experience}.`,
};

const socialIcons: Record<SocialNetwork, typeof Github> = {
	x: Twitter,
	linkedin: Linkedin,
	github: Github,
};

const socialColors: Record<SocialNetwork, ZineColor> = {
	x: "white",
	linkedin: "blue",
	github: "orange",
};

const projectColors: ZineColor[] = ["green", "lilac", "orange", "pink"];

export default function ZineHome() {
	return (
		<>
			<section aria-labelledby="zine-hero" className="mx-auto max-w-6xl px-4 pb-14 pt-10 sm:px-8 sm:pt-16">
				<div className="flex flex-wrap gap-3">
					<Sticker color="pink" tilt="-6">
						Issue #01
					</Sticker>
					<Sticker color="green" tilt="3">
						{profile.location}
					</Sticker>
					<Sticker color="lilac" tilt="-2">
						Now shipping
					</Sticker>
				</div>

				<h1 id="zine-hero" className={`${display} mt-6 text-[3.25rem] sm:text-8xl lg:text-9xl`}>
					Hi, I&apos;m{" "}
					<span className="inline-block -rotate-2 border-4 border-black bg-[#FFD60A] px-3 shadow-[8px_8px_0_0_#000]">
						{profile.name}
					</span>
				</h1>

				<div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start">
					<div className={`${card} relative p-5 sm:p-7`}>
						<span
							className={`${display} absolute -top-5 right-4 rotate-3 border-[3px] border-black bg-[#2F5BFF] px-3 py-1 text-sm text-white shadow-[3px_3px_0_0_#000]`}
						>
							FDE @ Vercel
						</span>
						<p className="text-xl font-bold leading-snug sm:text-2xl">
							{profile.role}. {profile.experience}.
						</p>
						<p className="mt-4 text-base font-medium sm:text-lg">
							I sit inside customers&apos; codebases and help them ship fast
							storefronts. This zine is where the notes from that work end up.
						</p>
					</div>

					<ul className="flex flex-col gap-4" aria-label="Elsewhere">
						{socialLinks.map((link) => {
							const Icon = socialIcons[link.network];
							return (
								<li key={link.network}>
									<a
										href={link.href}
										target="_blank"
										rel="noopener noreferrer"
										className={`${button} ${colors[socialColors[link.network]]} w-full justify-between text-lg`}
									>
										<span className="flex items-center gap-3">
											<Icon aria-hidden="true" className="size-5" strokeWidth={2.5} />
											{link.label}
										</span>
										<ArrowRight aria-hidden="true" className="size-5" strokeWidth={3} />
									</a>
								</li>
							);
						})}
					</ul>
				</div>
			</section>

			<Marquee
				items={["Next.js", "Storefronts", "Forward deployed", "Core Web Vitals", "Made in London"]}
			/>

			<section aria-labelledby="zine-blog" className="mx-auto max-w-6xl px-4 py-14 sm:px-8">
				<div className="flex flex-wrap items-end justify-between gap-4">
					<h2 id="zine-blog" className={`${display} text-5xl sm:text-6xl`}>
						Blog
					</h2>
					<Link href={`${ZINE_BASE}/blog`} className={`${button} ${colors.pink}`}>
						All posts <ArrowRight aria-hidden="true" className="size-4" strokeWidth={3} />
					</Link>
				</div>
				<ul className="mt-8 grid gap-6 md:grid-cols-3">
					{posts.slice(0, 3).map((post, index) => (
						<li key={post.slug}>
							<PostCard post={post} headingLevel="h3" index={index} />
						</li>
					))}
				</ul>
			</section>

			<section
				id="projects"
				aria-labelledby="zine-projects"
				className="scroll-mt-6 border-y-4 border-black bg-[#2F5BFF] py-14"
			>
				<div className="mx-auto max-w-6xl px-4 sm:px-8">
					<div className="flex flex-wrap items-center gap-4">
						<h2 id="zine-projects" className={`${display} text-5xl text-white sm:text-6xl`}>
							Projects
						</h2>
						<Sticker color="yellow" tilt="6">
							Case studies
						</Sticker>
					</div>
					<div className="mt-4">
						<PlaceholderNote>Placeholder projects for the prototype.</PlaceholderNote>
					</div>
					<ul className="mt-8 grid gap-8 md:grid-cols-2">
						{projects.map((project, index) => (
							<li key={project.name}>
								<article className={`${card} flex h-full flex-col p-5 sm:p-6`}>
									<div className="flex flex-wrap items-center justify-between gap-3">
										<h3 className={`${display} text-3xl`}>{project.name}</h3>
										<Sticker color={projectColors[index % projectColors.length]} tilt={index % 2 ? "3" : "-3"}>
											{project.kind}
										</Sticker>
									</div>
									<dl className="mt-5 flex flex-1 flex-col gap-4">
										<div>
											<dt className="text-sm font-black uppercase tracking-wider">The problem</dt>
											<dd className="mt-1 font-medium">{project.problem}</dd>
										</div>
										<div>
											<dt className="text-sm font-black uppercase tracking-wider">What I built</dt>
											<dd className="mt-1 font-medium">{project.built}</dd>
										</div>
										<div>
											<dt className="text-sm font-black uppercase tracking-wider">Stack</dt>
											<dd className="mt-2">
												<ul className="flex flex-wrap gap-2" aria-label={`${project.name} stack`}>
													{project.stack.map((tech) => (
														<li
															key={tech}
															className="border-2 border-black bg-[#FFF4D6] px-2 py-0.5 text-sm font-bold"
														>
															{tech}
														</li>
													))}
												</ul>
											</dd>
										</div>
									</dl>
									<div className="mt-6 flex flex-wrap gap-3">
										{project.links.map((link) => (
											<a
												key={link.label}
												href={link.href}
												target="_blank"
												rel="noopener noreferrer"
												className={`${button} ${colors.yellow} text-sm`}
											>
												{link.label}
												<span className="sr-only"> for {project.name}</span>
												<ArrowRight aria-hidden="true" className="size-4" strokeWidth={3} />
											</a>
										))}
									</div>
								</article>
							</li>
						))}
					</ul>
				</div>
			</section>

			<section id="say-hi" aria-labelledby="zine-say-hi" className="scroll-mt-6 mx-auto max-w-6xl px-4 py-14 sm:px-8">
				<div className="flex flex-wrap items-center gap-4">
					<h2 id="zine-say-hi" className={`${display} text-5xl sm:text-6xl`}>
						Say hi
					</h2>
					<Sticker color="orange" tilt="-3">
						Guestbook
					</Sticker>
				</div>
				<p className="mt-4 max-w-2xl text-lg font-medium">
					Leave a note for the fridge door. Questions about Next.js storefronts are
					extra welcome.
				</p>
				<div className="mt-8">
					<SayHi entries={guestbookEntries} />
				</div>
			</section>
		</>
	);
}
