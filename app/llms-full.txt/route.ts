import { llmsFullTxt } from "../_lib/markdown";
import { INDEXED } from "../_lib/site";

export const dynamic = "force-static";

/** Every page's Markdown twin in one file, for agents that want the whole site in one fetch. */
export function GET() {
	return new Response(llmsFullTxt(), {
		headers: {
			"Content-Type": "text/plain; charset=utf-8",
			...(INDEXED ? {} : { "X-Robots-Tag": "noindex, nofollow" }),
		},
	});
}
