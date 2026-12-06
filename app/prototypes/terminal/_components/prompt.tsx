"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
	type KeyboardEvent,
	type ReactNode,
	useCallback,
	useEffect,
	useId,
	useRef,
	useState,
} from "react";
import {
	BASE,
	getPost,
	lsDate,
	posts,
	profile,
	readingMinutes,
	sections,
	socials,
	tils,
	uses,
} from "../content";
import { PromptLine, PromptPrefix } from "./prompt-line";
import { link } from "./styles";
import styles from "./terminal.module.css";

type Entry = { id: number; command: string; output: ReactNode };

type Router = ReturnType<typeof useRouter>;

const COMMANDS = [
	{ name: "help", usage: "help", about: "list commands" },
	{ name: "ls", usage: "ls [blog|til|uses]", about: "list a directory" },
	{ name: "cat", usage: "cat <post>", about: "print a blog post" },
	{ name: "cd", usage: "cd <blog|uses|til|~>", about: "go to a page" },
	{ name: "whoami", usage: "whoami", about: "who is this" },
	{ name: "open", usage: "open <github|x|linkedin>", about: "open a profile in a new tab" },
	{ name: "uses", usage: "uses", about: "print my setup" },
	{ name: "til", usage: "til", about: "print the latest TILs" },
	{ name: "clear", usage: "clear", about: "clear the screen (ctrl+l)" },
] as const;

const SECTION_IDS = sections.map((section) => section.id);
const SOCIAL_IDS = socials.map((social) => social.id);
const POST_SLUGS = posts.map((post) => post.slug);

// What tab completes for each command's first argument.
const ARGUMENTS: Record<string, readonly string[]> = {
	ls: SECTION_IDS,
	cd: [...SECTION_IDS, "~", ".."],
	cat: POST_SLUGS,
	open: SOCIAL_IDS,
};

function Err({ children }: { children: ReactNode }) {
	return <p className="text-red-400">{children}</p>;
}

function Dim({ children }: { children: ReactNode }) {
	return <span className="text-neutral-500">{children}</span>;
}

// "blog/foo.md", "~/blog/foo" and "foo" all mean the post "foo".
function normalizeSlug(arg: string): string {
	return arg
		.replace(/^~\//, "")
		.replace(/^\.\//, "")
		.replace(/^blog\//, "")
		.replace(/\.md$/, "")
		.replace(/\/$/, "");
}

function listBlog(): ReactNode {
	return (
		<ul>
			{posts.map((post) => (
				<li key={post.slug} className="flex flex-wrap gap-x-3">
					<Dim>{lsDate(post.date)}</Dim>
					<Link href={`${BASE}/blog/${post.slug}`} className={link}>
						{post.slug}.md
					</Link>
				</li>
			))}
		</ul>
	);
}

function run(input: string, router: Router): ReactNode | "clear" {
	const [command = "", ...args] = input.trim().split(/\s+/);
	const arg = args[0];

	switch (command) {
		case "":
			return null;

		case "help":
			return (
				<div>
					<p className="text-neutral-400">available commands:</p>
					<dl className="mt-1 grid grid-cols-1 gap-x-4 sm:grid-cols-[max-content_1fr]">
						{COMMANDS.map((cmd) => (
							<div key={cmd.name} className="contents">
								<dt className="text-neutral-100">{cmd.usage}</dt>
								<dd className="mb-1 pl-4 text-neutral-500 sm:mb-0 sm:pl-0">{cmd.about}</dd>
							</div>
						))}
					</dl>
					<p className="mt-2 text-neutral-500">
						tab completes, ↑/↓ walks history, ⌘K / ctrl+k opens the palette.
					</p>
				</div>
			);

		case "whoami":
			return (
				<div>
					<p className="text-neutral-100">{profile.name}</p>
					<p>{profile.role}.</p>
					<p>{profile.bio}</p>
				</div>
			);

		case "ls": {
			if (!arg || arg === "~" || arg === ".") {
				return (
					<ul className="flex flex-wrap gap-x-6">
						{sections.map((section) => (
							<li key={section.id}>
								<Link href={section.href} className={link}>
									{section.id}/
								</Link>
							</li>
						))}
					</ul>
				);
			}
			const target = arg.replace(/^~\//, "").replace(/\/$/, "");
			if (target === "blog") return listBlog();
			if (target === "til") {
				return (
					<ul>
						{tils.map((til) => (
							<li key={til.slug} className="flex flex-wrap gap-x-3">
								<Dim>{til.date}</Dim>
								<Link href={`${BASE}/til#${til.slug}`} className={link}>
									{til.slug}.md
								</Link>
							</li>
						))}
					</ul>
				);
			}
			if (target === "uses") {
				return (
					<ul className="flex flex-wrap gap-x-6">
						{uses.map((group) => (
							<li key={group.id}>{group.id}.toml</li>
						))}
					</ul>
				);
			}
			return <Err>ls: {arg}: No such file or directory</Err>;
		}

		case "cat": {
			if (!arg) return <Err>usage: cat &lt;post&gt;. try: ls blog</Err>;
			const post = getPost(normalizeSlug(arg));
			if (!post) return <Err>cat: {arg}: No such file or directory</Err>;
			const intro = post.body.find((block) => block.type === "p");
			return (
				<div className="max-w-prose">
					<p className="text-neutral-100"># {post.title}</p>
					<p>
						<Dim>
							{lsDate(post.date)} · {readingMinutes(post)} min read
						</Dim>
					</p>
					<p className="mt-2">{intro?.type === "p" ? intro.text : post.summary}</p>
					<p className="mt-2">
						<Dim>[…] </Dim>
						<Link href={`${BASE}/blog/${post.slug}`} className={link}>
							read the full post
						</Link>
					</p>
				</div>
			);
		}

		case "cd": {
			const target = (arg ?? "~").replace(/^~\//, "").replace(/\/$/, "");
			if (target === "~" || target === "" || target === ".." || target === "/") {
				router.push(BASE);
				return null;
			}
			const section = sections.find((s) => s.id === target);
			if (section) {
				router.push(section.href);
				return null;
			}
			const post = getPost(normalizeSlug(target));
			if (post) {
				router.push(`${BASE}/blog/${post.slug}`);
				return null;
			}
			return <Err>cd: no such file or directory: {arg}</Err>;
		}

		case "open": {
			const social = socials.find((s) => s.id === arg);
			if (!social) {
				return <Err>open: unknown target{arg ? ` "${arg}"` : ""}. try: {SOCIAL_IDS.join(", ")}</Err>;
			}
			window.open(social.href, "_blank", "noopener,noreferrer");
			return (
				<p>
					<Dim>opening </Dim>
					<a href={social.href} target="_blank" rel="noopener noreferrer" className={link}>
						{social.handle}
					</a>
				</p>
			);
		}

		case "uses":
			return (
				<div>
					{uses.map((group) => (
						<div key={group.id} className="mb-1">
							<p className="text-neutral-100">[{group.id}]</p>
							<p className="pl-4 text-neutral-400">
								{group.items.map((item) => item.value).join(" · ")}
							</p>
						</div>
					))}
					<Link href={`${BASE}/uses`} className={link}>
						cd uses
					</Link>
				</div>
			);

		case "til":
			return (
				<div>
					{tils.slice(0, 3).map((til) => (
						<p key={til.slug}>
							<Dim>{til.date} </Dim>
							<Link href={`${BASE}/til#${til.slug}`} className={link}>
								{til.title}
							</Link>
						</p>
					))}
				</div>
			);

		case "clear":
			return "clear";

		case "sudo":
			return <Err>{profile.handle} is not in the sudoers file. This incident will be reported.</Err>;

		default:
			return (
				<p>
					<span className="text-red-400">zsh: command not found: {command}</span>
					<Dim>. type </Dim>
					<span className="text-neutral-100">help</span>
				</p>
			);
	}
}

function longestCommonPrefix(values: readonly string[]): string {
	if (values.length === 0) return "";
	let prefix = values[0];
	for (const value of values.slice(1)) {
		while (!value.startsWith(prefix)) prefix = prefix.slice(0, -1);
	}
	return prefix;
}

export function Prompt() {
	const router = useRouter();
	const inputId = useId();
	const inputRef = useRef<HTMLInputElement>(null);
	const [value, setValue] = useState("");
	const [entries, setEntries] = useState<Entry[]>([]);
	const [history, setHistory] = useState<string[]>([]);
	// -1 means "not walking history"; otherwise an index into `history`.
	const [historyIndex, setHistoryIndex] = useState(-1);
	const draftRef = useRef("");
	// Set when code (history, completion) replaces the value, so the caret moves to the end.
	const caretToEndRef = useRef(false);
	const nextId = useRef(0);
	const [caret, setCaret] = useState({ position: 0, scroll: 0 });
	const [focused, setFocused] = useState(false);

	const syncCaret = useCallback(() => {
		const el = inputRef.current;
		if (!el) return;
		setCaret({ position: el.selectionStart ?? el.value.length, scroll: el.scrollLeft });
	}, []);

	useEffect(() => {
		// After a command runs, keep the prompt in view. Skipped on first render so
		// the page doesn't jump to the prompt on load.
		if (entries.length === 0) return;
		inputRef.current?.scrollIntoView({ block: "nearest" });
	}, [entries]);

	function replaceValue(next: string) {
		caretToEndRef.current = true;
		setValue(next);
	}

	function push(command: string, output: ReactNode) {
		const id = nextId.current++;
		setEntries((current) => [...current, { id, command, output }]);
	}

	function submit() {
		const command = value;
		setValue("");
		setHistoryIndex(-1);
		setCaret({ position: 0, scroll: 0 });
		if (command.trim()) {
			setHistory((current) =>
				current[current.length - 1] === command.trim() ? current : [...current, command.trim()],
			);
		}
		const output = run(command, router);
		if (output === "clear") {
			setEntries([]);
			return;
		}
		push(command, output);
	}

	function complete() {
		const parts = value.split(" ");
		const last = parts[parts.length - 1];
		const candidates =
			parts.length === 1
				? COMMANDS.map((cmd) => cmd.name)
				: parts.length === 2
					? (ARGUMENTS[parts[0]] ?? [])
					: [];
		const matches = candidates.filter((candidate) => candidate.startsWith(last));
		if (matches.length === 0) return;
		if (matches.length === 1) {
			parts[parts.length - 1] = matches[0];
			replaceValue(`${parts.join(" ")} `);
			return;
		}
		const prefix = longestCommonPrefix(matches);
		if (prefix.length > last.length) {
			parts[parts.length - 1] = prefix;
			replaceValue(parts.join(" "));
			return;
		}
		// Ambiguous: show the options, like a shell does on a second tab.
		push(value, <p className="flex flex-wrap gap-x-4 text-neutral-400">{matches.map((m) => <span key={m}>{m}</span>)}</p>);
	}

	function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
		if (event.key === "Enter") {
			event.preventDefault();
			submit();
		} else if (
			event.key === "Tab" &&
			!event.shiftKey &&
			!event.ctrlKey &&
			!event.altKey &&
			!event.metaKey &&
			value.trim() !== ""
		) {
			// Only plain forward Tab on a non-empty prompt completes. Every other Tab,
			// Shift+Tab included, moves focus as usual, so keyboard users never get stuck.
			event.preventDefault();
			complete();
		} else if (event.key === "ArrowUp") {
			if (history.length === 0) return;
			event.preventDefault();
			if (historyIndex === -1) draftRef.current = value;
			const index = historyIndex === -1 ? history.length - 1 : Math.max(0, historyIndex - 1);
			setHistoryIndex(index);
			replaceValue(history[index]);
		} else if (event.key === "ArrowDown") {
			if (historyIndex === -1) return;
			event.preventDefault();
			const index = historyIndex + 1;
			if (index >= history.length) {
				setHistoryIndex(-1);
				replaceValue(draftRef.current);
			} else {
				setHistoryIndex(index);
				replaceValue(history[index]);
			}
		} else if (event.key === "l" && event.ctrlKey) {
			event.preventDefault();
			setEntries([]);
		} else if (
			event.key === "c" &&
			event.ctrlKey &&
			event.currentTarget.selectionStart === event.currentTarget.selectionEnd
		) {
			event.preventDefault();
			push(`${value}^C`, null);
			setValue("");
			setHistoryIndex(-1);
		}
	}

	// After history or completion writes a new value, put the caret at its end.
	useEffect(() => {
		const el = inputRef.current;
		if (!el || !caretToEndRef.current) return;
		caretToEndRef.current = false;
		el.setSelectionRange(value.length, value.length);
		el.scrollLeft = el.scrollWidth;
		syncCaret();
	}, [value, syncCaret]);

	const before = value.slice(0, caret.position);
	const under = value.charAt(caret.position) || " ";

	return (
		<section
			aria-label="Interactive terminal"
			className="mt-2"
			onClick={(event) => {
				// Clicking empty space focuses the prompt, as in a real terminal window.
				const target = event.target as HTMLElement;
				if (target.closest("a, button") || window.getSelection()?.toString()) return;
				inputRef.current?.focus();
			}}
		>
			<div role="log" aria-live="polite" aria-label="Command output">
				{entries.map((entry) => (
					<div key={entry.id} className="mb-3">
						<PromptLine command={entry.command} />
						{entry.output ? <div className="mt-1 text-neutral-300">{entry.output}</div> : null}
					</div>
				))}
			</div>

			<div className="flex items-baseline rounded-[2px] outline-offset-4 has-[:focus-visible]:outline has-[:focus-visible]:outline-1 has-[:focus-visible]:outline-emerald-400/60">
				<label htmlFor={inputId} className="shrink-0">
					<PromptPrefix />
					<span className="sr-only">Type a command, for example help</span>
				</label>
				<div className="relative min-w-0 flex-1">
					<input
						ref={inputRef}
						id={inputId}
						type="text"
						value={value}
						onChange={(event) => {
							setValue(event.target.value);
							setHistoryIndex(-1);
							syncCaret();
						}}
						onKeyDown={onKeyDown}
						onKeyUp={syncCaret}
						onSelect={syncCaret}
						onScroll={syncCaret}
						onFocus={() => {
							setFocused(true);
							syncCaret();
						}}
						onBlur={() => setFocused(false)}
						autoComplete="off"
						autoCapitalize="off"
						autoCorrect="off"
						spellCheck={false}
						enterKeyHint="go"
						placeholder={focused ? "" : "type help"}
						className="w-full bg-transparent text-base text-neutral-100 caret-transparent outline-none placeholder:text-neutral-600 sm:text-sm"
					/>
					{/* Block caret drawn over the input. Monospace makes the offset exact. */}
					<div
						aria-hidden="true"
						className="pointer-events-none absolute inset-0 overflow-hidden whitespace-pre text-base sm:text-sm"
					>
						<span style={{ transform: `translateX(-${caret.scroll}px)` }} className="inline-block">
							<span className="invisible">{before}</span>
							{focused ? (
								<span className={`${styles.blink} bg-emerald-400 text-neutral-950`}>{under}</span>
							) : value ? (
								// Unfocused: a hollow block, like a terminal window in the background.
								<span className="text-transparent outline outline-1 -outline-offset-1 outline-neutral-600">
									{under}
								</span>
							) : null}
						</span>
					</div>
				</div>
			</div>
		</section>
	);
}
