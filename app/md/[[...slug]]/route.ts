import { markdownFor, markdownRoutes, notFoundMarkdown } from "../../_lib/markdown";
import { INDEXED, absolute } from "../../_lib/site";

export const dynamic = "force-static";
// Any other path answers too, with a Markdown 404, so an agent that asks for Markdown never gets an HTML error page.
export const dynamicParams = true;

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
	// Vary: Accept tells caches this URL also answers with HTML, so neither variant is served for the other. Next.js
	// keeps a route handler's own Vary (it drops one from next.config on pages); see docs/decisions/indexing.md.
	const headers = { "Content-Type": "text/markdown; charset=utf-8", Vary: "Accept" };
	if (body === null) {
		return new Response(notFoundMarkdown(slug), { status: 404, headers });
	}
	const page = absolute(slug.length ? `/${slug.join("/")}` : "");
	return new Response(body, {
		headers: {
			...headers,
			Link: `<${page}>; rel="canonical"`,
			...(INDEXED ? {} : { "X-Robots-Tag": "noindex, nofollow" }),
		},
	});
}
