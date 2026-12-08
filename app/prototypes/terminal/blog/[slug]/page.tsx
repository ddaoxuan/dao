import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CodeBlock } from "../../_components/code-block";
import { PromptLine } from "../../_components/prompt-line";
import { link } from "../../_components/styles";
import { BASE, getPost, posts, readingMinutes } from "../../content";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
	return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const { slug } = await params;
	const post = getPost(slug);
	if (!post) return {};
	return { title: post.title, description: post.summary };
}

export default async function BlogPost({ params }: Props) {
	const { slug } = await params;
	const post = getPost(slug);
	if (!post) notFound();

	const sorted = [...posts].sort((a, b) => b.date.localeCompare(a.date));
	const index = sorted.findIndex((p) => p.slug === post.slug);
	const newer = sorted[index - 1];
	const older = sorted[index + 1];

	return (
		<article className="min-w-0">
			<PromptLine path="~/blog" command={`cat ${post.slug}.md`} />

			<header className="mt-3 text-neutral-500">
				<p>---</p>
				<dl className="grid grid-cols-[6ch_minmax(0,1fr)] gap-x-2">
					<dt>date:</dt>
					<dd className="text-neutral-300">
						<time dateTime={post.date}>{post.date}</time>
					</dd>
					<dt>read:</dt>
					<dd className="text-neutral-300">{readingMinutes(post)} min</dd>
					<dt>tags:</dt>
					<dd className="text-neutral-300">[{post.tags.join(", ")}]</dd>
				</dl>
				<p>---</p>
				<p className="mt-3 text-neutral-500"># note: placeholder copy for the prototype</p>
			</header>

			<h1 className="mt-4 text-lg font-medium text-neutral-50 sm:text-xl">
				<span aria-hidden="true" className="text-emerald-400">
					#{" "}
				</span>
				{post.title}
			</h1>

			<div className="mt-4 max-w-[68ch] space-y-4 text-neutral-300">
				{post.body.map((block, i) => {
					// Body blocks are static content, so the index is a stable key.
					if (block.type === "code") {
						return <CodeBlock key={i} code={block.code} lang={block.lang} filename={block.filename} />;
					}
					if (block.type === "h2") {
						return (
							<h2 key={i} className="pt-2 font-medium text-neutral-100">
								<span aria-hidden="true" className="text-neutral-600">
									##{" "}
								</span>
								{block.text}
							</h2>
						);
					}
					return <p key={i}>{block.text}</p>;
				})}
			</div>

			<footer className="mt-10 border-t border-neutral-800 pt-4">
				<nav aria-label="More posts" className="space-y-1">
					{newer ? (
						<p>
							<span className="text-neutral-600">newer </span>
							<Link href={`${BASE}/blog/${newer.slug}`} className={link}>
								{newer.title}
							</Link>
						</p>
					) : null}
					{older ? (
						<p>
							<span className="text-neutral-600">older </span>
							<Link href={`${BASE}/blog/${older.slug}`} className={link}>
								{older.title}
							</Link>
						</p>
					) : null}
					<p className="pt-2">
						<span aria-hidden="true" className="text-emerald-400">
							${" "}
						</span>
						<Link href={`${BASE}/blog`} className={link}>
							cd ..
						</Link>
						<span className="text-neutral-600"> # all posts</span>
					</p>
				</nav>
			</footer>
		</article>
	);
}
