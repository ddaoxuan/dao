import type { Metadata } from "next";

import { Container, SampleTag } from "../components/grid";
import { PostList } from "../components/post-list";
import { posts } from "../content";

export const metadata: Metadata = { title: "Writing" };

export default function WritingIndex() {
	return (
		<Container>
			<div className="grid grid-cols-1 gap-x-6 gap-y-8 pt-12 pb-24 md:grid-cols-12 md:pt-24">
				<div className="md:col-span-3">
					<p className="font-mono text-sm text-[var(--ed-accent)]">01</p>
					<p className="mt-2 font-mono text-xs text-neutral-500">
						{posts.length} entries
					</p>
					<p className="mt-3">
						<SampleTag>Sample posts</SampleTag>
					</p>
				</div>
				<div className="min-w-0 md:col-span-9">
					<h1 className="text-[clamp(3.25rem,11vw,9rem)] font-semibold leading-[0.88] tracking-[-0.055em]">
						Writing
					</h1>
					<p className="mt-6 max-w-[42ch] text-lg text-neutral-600">
						Notes on Next.js, commerce performance and forward deployed work.
					</p>
					<div className="mt-12">
						<PostList items={posts} />
					</div>
				</div>
			</div>
		</Container>
	);
}
