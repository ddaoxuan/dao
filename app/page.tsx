/* Hallmark · pre-emit critique: P4 H5 E4 S5 R5 V5 */
/* Hallmark · genre: modern-minimal · macrostructure: Split Studio · theme: existing dark-neutral · enrichment: none · nav: N9 · footer: Ft2 */
import { ArrowUpRight, Github, Linkedin } from "lucide-react";

const socialLinks = [
	{
		label: "X",
		href: "https://go.daoxuan.dev/x?utm_source=website",
		icon: null,
	},
	{
		label: "LinkedIn",
		href: "https://go.daoxuan.dev/linkedin?utm_source=website",
		icon: Linkedin,
	},
	{
		label: "GitHub",
		href: "https://go.daoxuan.dev/github?utm_source=website",
		icon: Github,
	},
] as const;

export default function Home() {
	return (
		<div className="w-full overflow-x-clip text-white">
			<header className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8 sm:py-8 lg:px-12">
				<p className="text-sm font-semibold tracking-tight sm:text-base">
					Dawid Dao Xuan
				</p>
				<a
					target="_blank"
					rel="noopener noreferrer"
					href="https://virginexperiencedays.co.uk"
					className="inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-white px-4 text-sm font-semibold text-neutral-950 transition-transform duration-150 hover:-translate-y-px focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500 active:translate-y-0 motion-reduce:transform-none motion-reduce:transition-none"
				>
					Current role
					<ArrowUpRight aria-hidden="true" className="size-4" />
				</a>
			</header>

			<main className="mx-auto w-full max-w-7xl px-5 pb-16 pt-10 sm:px-8 sm:pb-20 sm:pt-16 lg:px-12 lg:pb-28 lg:pt-20">
				<section
					aria-labelledby="introduction"
					className="grid min-w-0 gap-10 border-t border-white/20 pt-8 sm:pt-10 lg:grid-cols-12 lg:gap-12 lg:pt-12"
				>
					<div className="min-w-0 lg:col-span-7">
						<h1
							id="introduction"
							className="max-w-4xl min-w-0 text-5xl font-bold leading-[0.98] tracking-[-0.045em] text-balance [overflow-wrap:anywhere] sm:text-6xl lg:text-7xl"
						>
							I build high-performance commerce storefronts.
						</h1>
					</div>

					<div className="flex max-w-xl flex-col gap-8 lg:col-span-5 lg:pt-2">
						<p className="text-lg leading-relaxed text-neutral-300 sm:text-xl">
							I&apos;m Dawid, a Senior Software Engineer with over 5 years of
							experience building enterprise-scale e-commerce storefronts,
							primarily with Next.js.
						</p>

						<div className="flex gap-3">
							<span
								aria-hidden="true"
								className="mt-2 size-2 shrink-0 rounded-full bg-orange-500"
							/>
							<div>
								<p className="text-sm leading-relaxed text-neutral-400">
									Currently Senior Frontend Developer at
								</p>
								<p className="mt-1 text-base font-semibold text-white">
									Virgin Experience Days
								</p>
							</div>
						</div>
					</div>
				</section>

				<footer className="mt-16 flex flex-col gap-3 border-t border-white/20 pt-5 sm:mt-24 sm:flex-row sm:items-center sm:justify-between">
					<p className="text-sm text-neutral-500">Elsewhere</p>
					<nav aria-label="Social profiles">
						<ul className="flex flex-wrap items-center gap-x-5 gap-y-1">
							{socialLinks.map(({ label, href, icon: Icon }) => (
								<li key={label}>
									<a
										target="_blank"
										rel="noopener noreferrer"
										href={href}
										className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap text-sm text-neutral-400 underline decoration-white/30 underline-offset-4 transition-colors duration-150 hover:text-white focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500"
									>
										{Icon ? (
											<Icon aria-hidden="true" className="size-4" />
										) : null}
										{label}
									</a>
								</li>
							))}
						</ul>
					</nav>
				</footer>
			</main>
		</div>
	);
}
