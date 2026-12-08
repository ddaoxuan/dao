import Link from "next/link";
import { PromptLine } from "./_components/prompt-line";
import { link } from "./_components/styles";
import { BASE } from "./content";

export default function TerminalNotFound() {
	return (
		<div>
			<PromptLine command="cat ./this-page" />
			<h1 className="mt-1 text-red-400">cat: ./this-page: No such file or directory (404)</h1>
			<p className="mt-4">
				<span aria-hidden="true" className="text-emerald-400">
					${" "}
				</span>
				<Link href={`${BASE}/blog`} className={link}>
					ls ~/blog
				</Link>
				<span className="text-neutral-600"> # all posts</span>
			</p>
			<p>
				<span aria-hidden="true" className="text-emerald-400">
					${" "}
				</span>
				<Link href={BASE} className={link}>
					cd ~
				</Link>
				<span className="text-neutral-600"> # home</span>
			</p>
		</div>
	);
}
