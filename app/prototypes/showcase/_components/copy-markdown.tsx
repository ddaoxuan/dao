"use client";

import { Button } from "@ui-sdk/react/button";
import { toast } from "@ui-sdk/react/toast";

import { usePage } from "./page-context";

/** Copies the page as Markdown (built on the server from the same data the page renders). */
export function CopyMarkdown() {
	const { markdown } = usePage();
	if (!markdown) return null;

	async function copy() {
		try {
			await navigator.clipboard.writeText(markdown);
			toast("Copied as Markdown");
		} catch {
			toast("Could not copy the page", { description: "Your browser blocked the clipboard." });
		}
	}

	return (
		<Button className="button button--quiet button--small copy-md" onClick={copy}>
			Copy as Markdown
		</Button>
	);
}
