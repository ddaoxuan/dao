"use client";

import { Button } from "@ui-sdk/react/button";
import { toast } from "@ui-sdk/react/toast";

/** Copies a code block's text and confirms with a toast. */
export function CopyButton({ code, label }: { code: string; label: string }) {
	async function copy() {
		try {
			await navigator.clipboard.writeText(code);
			toast("Code copied");
		} catch {
			toast("Could not copy the code", { description: "Select the code and copy it by hand." });
		}
	}

	return (
		<Button className="button button--quiet button--small prose-copy" onClick={copy} aria-label={label}>
			Copy
		</Button>
	);
}
