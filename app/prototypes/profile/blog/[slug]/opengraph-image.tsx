import { ogSize, renderOgImage } from "../../_components/og";
import { getPost, posts } from "../../_data/posts";

export const alt = "Blog post cover";
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
	return posts.map((post) => ({ slug: post.slug }));
}

export default async function Image({
	params,
}: {
	// A plain object in Next 15, a Promise from Next 16; awaiting covers both.
	params: { slug: string } | Promise<{ slug: string }>;
}) {
	const { slug } = await params;
	const post = getPost(slug);
	return renderOgImage({ kicker: "Writing", title: post?.title ?? "Writing", slug });
}
