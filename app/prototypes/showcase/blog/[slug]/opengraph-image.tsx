import { POSTS, postBySlug } from "../../_data/posts";
import { ogCard, OG_SIZE } from "../og";

export const alt = "A sample post by Dawid Daoxuan";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
	return POSTS.map((post) => ({ slug: post.slug }));
}

export default async function OpengraphImage({ params }: { params: Promise<{ slug: string }> }) {
	const { slug } = await params;
	const post = postBySlug(slug);
	return ogCard(post?.title ?? "Writing", "Sample post by Dawid Daoxuan");
}
