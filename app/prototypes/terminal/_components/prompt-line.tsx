import { profile } from "../content";

// A static "user@host:path $ command" line, as it would appear in scrollback.
export function PromptLine({
	path = "~",
	command,
	className = "",
}: {
	path?: string;
	command: string;
	className?: string;
}) {
	return (
		<p className={`break-words ${className}`}>
			<PromptPrefix path={path} />
			<span className="text-neutral-100">{command}</span>
		</p>
	);
}

export function PromptPrefix({ path = "~" }: { path?: string }) {
	return (
		<span aria-hidden="true" className="select-none">
			<span className="hidden text-neutral-500 sm:inline">
				{profile.handle}@{profile.host}:
			</span>
			<span className="text-neutral-400">{path}</span>
			<span className="text-emerald-400"> $ </span>
		</span>
	);
}
