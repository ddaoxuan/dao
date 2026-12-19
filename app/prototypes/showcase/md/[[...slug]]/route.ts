import { notFound } from "next/navigation";

import { markdownFor, markdownRoutes } from "../../_lib/markdown";
import { INDEXED, absolute } from "../../_lib/site";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
	return markdownRoutes().map((slug) => ({ slug }));
}

/**
 * Each page as Markdown. Reached directly at /md/<path>, at <path>.md, or through content negotiation: next.config
 * rewrites a page request that accepts text/markdown here, so agents get ~KB of Markdown instead of the HTML document.
 * The twin names its page as canonical, so search engines fold it into the page rather than list it twice.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ slug?: string[] }> }) {
	const { slug = [] } = await params;
	const body = markdownFor(slug);
	if (body === null) notFound();
	const page = absolute(slug.length ? `/${slug.join("/")}` : "");
	return new Response(body, {
		headers: {
			"Content-Type": "text/markdown; charset=utf-8",
			Link: `<${page}>; rel="canonical"`,
			...(INDEXED ? {} : { "X-Robots-Tag": "noindex, nofollow" }),
		},
	});
}
