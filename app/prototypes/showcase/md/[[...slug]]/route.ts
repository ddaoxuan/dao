import { notFound } from "next/navigation";

import { markdownFor, markdownRoutes } from "../../_lib/markdown";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
	return markdownRoutes().map((slug) => ({ slug }));
}

/**
 * Each page as Markdown. Reached directly at /md/<path>, or through content negotiation: next.config rewrites a
 * page request that accepts text/markdown here, so agents get ~KB of Markdown instead of the HTML document.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ slug?: string[] }> }) {
	const { slug = [] } = await params;
	const body = markdownFor(slug);
	if (body === null) notFound();
	return new Response(body, {
		headers: {
			"Content-Type": "text/markdown; charset=utf-8",
			Vary: "Accept",
		},
	});
}
