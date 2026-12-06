import { renderCover } from "../../../_components/og";
import { posts } from "../../../_data/posts";

// The post's cover: its generated heat-cell art, rendered once at build.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
	return posts.map((post) => ({ slug: post.slug }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
	const { slug } = await params;
	return renderCover(slug);
}
