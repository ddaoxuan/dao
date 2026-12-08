import { focusRing } from "./styles";

// A code block that scrolls sideways inside itself, so the page never does.
// Comment lines are dimmed and a leading "$ " is tinted; no highlighter dependency.
export function CodeBlock({
	code,
	lang,
	filename,
}: {
	code: string;
	lang: string;
	filename?: string;
}) {
	const label = filename ?? lang;
	return (
		<figure className="my-5 min-w-0 rounded-md border border-neutral-800 bg-neutral-900/60">
			<figcaption className="flex items-center justify-between border-b border-neutral-800 px-3 py-1.5 text-[11px] text-neutral-500">
				<span className="truncate">{label}</span>
				{filename ? <span className="ml-3 shrink-0">{lang}</span> : null}
			</figcaption>
			<pre
				// Focusable so keyboard users can scroll a wide block sideways.
				tabIndex={0}
				aria-label={`${label} code`}
				className={`${focusRing} overflow-x-auto px-3 py-3 text-[12px] leading-relaxed sm:text-[13px]`}
			>
				<code>
					{code.split("\n").map((line, index) => (
						// Lines are static content, so the index is a stable key.
						<span key={index} className="block">
							<Line text={line} />
						</span>
					))}
				</code>
			</pre>
		</figure>
	);
}

function Line({ text }: { text: string }) {
	const trimmed = text.trimStart();
	if (trimmed.startsWith("//") || trimmed.startsWith("# ")) {
		return <span className="text-neutral-500">{text}</span>;
	}
	if (text.startsWith("$ ")) {
		return (
			<>
				<span className="select-none text-emerald-400">$ </span>
				<span className="text-neutral-200">{text.slice(2)}</span>
			</>
		);
	}
	return <span className="text-neutral-200">{text || " "}</span>;
}
