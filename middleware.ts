import { NextResponse } from "next/server";

/**
 * Markdown requests to the showcase: say that the response depends on Accept. The same URL serves HTML or Markdown
 * by that header, and Next.js replaces a Vary set in next.config or in the Markdown route with its own list.
 * Runs only for requests that ask for Markdown (see the matcher), so pages pay nothing.
 */
export function middleware() {
	const response = NextResponse.next();
	response.headers.set("Vary", "Accept");
	return response;
}

// Next.js reads this config at build time, so it has to be written out literally.
export const config = {
	matcher: [
		{ source: "/prototypes/showcase", has: [{ type: "header", key: "accept", value: "(.*)text/markdown(.*)" }] },
		{ source: "/prototypes/showcase/:path*", has: [{ type: "header", key: "accept", value: "(.*)text/markdown(.*)" }] },
	],
};
