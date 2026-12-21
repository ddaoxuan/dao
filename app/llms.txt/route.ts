import { llmsTxt } from "../_lib/markdown";
import { INDEXED } from "../_lib/site";

export const dynamic = "force-static";

/** The site map for language models (llmstxt.org), built from the same data as the pages. */
export function GET() {
	return new Response(llmsTxt(), {
		headers: {
			"Content-Type": "text/plain; charset=utf-8",
			...(INDEXED ? {} : { "X-Robots-Tag": "noindex, nofollow" }),
		},
	});
}
