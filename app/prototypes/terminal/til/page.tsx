import type { Metadata } from "next";
import { CodeBlock } from "../_components/code-block";
import { PromptLine } from "../_components/prompt-line";
import { focusRing } from "../_components/styles";
import { tils } from "../content";

export const metadata: Metadata = {
	title: "til",
	description: "Short things I learned, dated.",
};

export default function TilPage() {
	const sorted = [...tils].sort((a, b) => b.date.localeCompare(a.date));

	return (
		<div>
			<PromptLine path="~/til" command="tail -n 5 *.md" />
			<h1 className="sr-only">Today I learned</h1>
			<p className="mt-3 text-neutral-500"># short notes, newest first. placeholder entries for the prototype.</p>

			<ol className="mt-6 space-y-8">
				{sorted.map((til) => (
					<li key={til.slug} id={til.slug} className="min-w-0 scroll-mt-6">
						<article aria-labelledby={`${til.slug}-title`}>
							<p className="text-neutral-600">
								==&gt;{" "}
								<a href={`#${til.slug}`} className={`${focusRing} hover:text-neutral-300`}>
									{til.slug}.md
								</a>{" "}
								&lt;==
							</p>
							<h2 id={`${til.slug}-title`} className="mt-1 font-medium text-neutral-100">
								{til.title}
							</h2>
							<p className="text-[12px] text-neutral-500">
								<time dateTime={til.date}>{til.date}</time>
								{til.tags.map((tag) => (
									<span key={tag}> #{tag}</span>
								))}
							</p>
							<p className="mt-2 max-w-[68ch] text-neutral-300">{til.body}</p>
							{til.code ? <CodeBlock code={til.code.code} lang={til.code.lang} /> : null}
						</article>
					</li>
				))}
			</ol>
		</div>
	);
}
