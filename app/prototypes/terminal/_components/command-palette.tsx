"use client";

import { useRouter } from "next/navigation";
import {
	type KeyboardEvent as ReactKeyboardEvent,
	useCallback,
	useEffect,
	useId,
	useMemo,
	useRef,
	useState,
} from "react";
import { BASE, lsDate, posts, sections, socials, tils } from "../content";
import { focusRing } from "./styles";

type Item = {
	id: string;
	group: "pages" | "posts" | "til" | "links";
	label: string;
	hint: string;
	href: string;
	external?: boolean;
};

const ITEMS: Item[] = [
	{ id: "page-home", group: "pages", label: "~ home", hint: "cd ~", href: BASE },
	...sections.map((section) => ({
		id: `page-${section.id}`,
		group: "pages" as const,
		label: section.id,
		hint: section.description,
		href: section.href,
	})),
	...posts.map((post) => ({
		id: `post-${post.slug}`,
		group: "posts" as const,
		label: post.title,
		hint: lsDate(post.date),
		href: `${BASE}/blog/${post.slug}`,
	})),
	...tils.map((til) => ({
		id: `til-${til.slug}`,
		group: "til" as const,
		label: til.title,
		hint: til.date,
		href: `${BASE}/til#${til.slug}`,
	})),
	...socials.map((social) => ({
		id: `link-${social.id}`,
		group: "links" as const,
		label: `open ${social.id}`,
		hint: social.handle,
		href: social.href,
		external: true,
	})),
];

const GROUP_LABEL: Record<Item["group"], string> = {
	pages: "pages",
	posts: "blog",
	til: "til",
	links: "links",
};

// Substring matches rank first, then in-order character matches ("pbf" finds
// "post black friday"). Returns -1 for no match.
function score(item: Item, query: string): number {
	if (!query) return 0;
	const haystack = `${item.label} ${item.hint} ${item.group}`.toLowerCase();
	const needle = query.toLowerCase().trim();
	if (!needle) return 0;
	const index = haystack.indexOf(needle);
	if (index !== -1) return 1000 - index;
	let position = 0;
	for (const char of needle) {
		if (char === " ") continue;
		position = haystack.indexOf(char, position);
		if (position === -1) return -1;
		position += 1;
	}
	return 1;
}

export function CommandPalette() {
	const router = useRouter();
	const [open, setOpen] = useState(false);
	const [query, setQuery] = useState("");
	const [active, setActive] = useState(0);
	const [shortcut, setShortcut] = useState("⌘K");
	const inputRef = useRef<HTMLInputElement>(null);
	const listRef = useRef<HTMLUListElement>(null);
	const returnFocusRef = useRef<HTMLElement | null>(null);
	const titleId = useId();
	const listId = useId();

	const results = useMemo(
		() =>
			ITEMS.map((item) => ({ item, score: score(item, query) }))
				.filter((entry) => entry.score >= 0)
				.sort((a, b) => b.score - a.score)
				.map((entry) => entry.item),
		[query],
	);

	const show = useCallback(() => {
		returnFocusRef.current = document.activeElement as HTMLElement | null;
		setQuery("");
		setActive(0);
		setOpen(true);
	}, []);

	const close = useCallback(() => {
		setOpen(false);
		const target = returnFocusRef.current;
		returnFocusRef.current = null;
		// Wait for the dialog to unmount, then put focus back where it was.
		requestAnimationFrame(() => target?.focus?.());
	}, []);

	useEffect(() => {
		if (!navigator.platform.toLowerCase().includes("mac")) setShortcut("Ctrl K");
	}, []);

	useEffect(() => {
		function onKeyDown(event: KeyboardEvent) {
			if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
				event.preventDefault();
				if (open) close();
				else show();
			}
		}
		document.addEventListener("keydown", onKeyDown);
		return () => document.removeEventListener("keydown", onKeyDown);
	}, [open, show, close]);

	useEffect(() => {
		if (!open) return;
		inputRef.current?.focus();
		const { overflow } = document.documentElement.style;
		document.documentElement.style.overflow = "hidden";
		return () => {
			document.documentElement.style.overflow = overflow;
		};
	}, [open]);

	useEffect(() => {
		if (!open) return;
		const option = listRef.current?.querySelector<HTMLElement>(
			'[aria-selected="true"]',
		);
		option?.scrollIntoView({ block: "nearest" });
	}, [active, open]);

	function choose(item: Item | undefined) {
		if (!item) return;
		if (item.external) {
			window.open(item.href, "_blank", "noopener,noreferrer");
			close();
			return;
		}
		// Navigating moves focus to the new page, so don't restore it.
		returnFocusRef.current = null;
		setOpen(false);
		router.push(item.href);
	}

	function onKeyDown(event: ReactKeyboardEvent) {
		switch (event.key) {
			case "ArrowDown":
				event.preventDefault();
				setActive((index) => (results.length ? (index + 1) % results.length : 0));
				break;
			case "ArrowUp":
				event.preventDefault();
				setActive((index) =>
					results.length ? (index - 1 + results.length) % results.length : 0,
				);
				break;
			case "Home":
				event.preventDefault();
				setActive(0);
				break;
			case "End":
				event.preventDefault();
				setActive(Math.max(0, results.length - 1));
				break;
			case "Enter":
				event.preventDefault();
				choose(results[active]);
				break;
			case "Escape":
				event.preventDefault();
				close();
				break;
			case "Tab":
				// The input is the only focusable element: keep focus inside the dialog.
				event.preventDefault();
				break;
		}
	}

	const activeItem = results[active];

	return (
		<>
			<button
				type="button"
				onClick={show}
				aria-haspopup="dialog"
				className={`${focusRing} flex items-center gap-2 rounded border border-neutral-800 px-2 py-0.5 text-[11px] text-neutral-400 transition-colors hover:border-neutral-700 hover:text-neutral-200`}
			>
				<span className="hidden sm:inline">search</span>
				<kbd className="font-[inherit]">{shortcut}</kbd>
			</button>

			{open ? (
				<div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]">
					<div
						aria-hidden="true"
						className="absolute inset-0 bg-black/70 backdrop-blur-[2px]"
						onClick={close}
					/>
					<div
						role="dialog"
						aria-modal="true"
						aria-labelledby={titleId}
						onKeyDown={onKeyDown}
						className="relative w-full max-w-lg overflow-hidden rounded-lg border border-neutral-800 bg-[#0d0d0d] text-sm shadow-2xl shadow-black/60"
					>
						<h2 id={titleId} className="sr-only">
							Command palette
						</h2>
						<div className="flex items-center gap-2 border-b border-neutral-800 px-3">
							<span aria-hidden="true" className="text-emerald-400">
								&gt;
							</span>
							<input
								ref={inputRef}
								type="text"
								role="combobox"
								aria-expanded="true"
								aria-controls={listId}
								aria-autocomplete="list"
								aria-activedescendant={activeItem ? `${listId}-${activeItem.id}` : undefined}
								aria-label="Search pages, posts and links"
								placeholder="jump to…"
								autoComplete="off"
								spellCheck={false}
								value={query}
								onChange={(event) => {
									setQuery(event.target.value);
									setActive(0);
								}}
								className="h-11 w-full bg-transparent text-base text-neutral-100 placeholder:text-neutral-600 focus:outline-none sm:text-sm"
							/>
							<kbd className="shrink-0 rounded border border-neutral-800 px-1.5 text-[10px] text-neutral-500">
								esc
							</kbd>
						</div>
						<ul
							ref={listRef}
							id={listId}
							role="listbox"
							aria-label="Results"
							className="max-h-[50vh] overflow-y-auto py-1"
						>
							{results.length === 0 ? (
								<li role="presentation" className="px-3 py-3 text-neutral-500">
									no matches for &quot;{query}&quot;
								</li>
							) : (
								results.map((item, index) => {
									const selected = index === active;
									const startsGroup = index === 0 || results[index - 1].group !== item.group;
									return (
										<li
											key={item.id}
											id={`${listId}-${item.id}`}
											role="option"
											aria-selected={selected}
											onMouseMove={() => setActive(index)}
											onClick={() => choose(item)}
											className={`flex cursor-pointer items-baseline gap-3 px-3 py-1.5 ${
												selected ? "bg-neutral-800/80 text-neutral-100" : "text-neutral-300"
											} ${startsGroup && index !== 0 ? "mt-1 border-t border-neutral-900 pt-2" : ""}`}
										>
											<span
												aria-hidden="true"
												className={`w-3 shrink-0 ${selected ? "text-emerald-400" : "text-transparent"}`}
											>
												›
											</span>
											<span className="min-w-0 flex-1 truncate">{item.label}</span>
											<span className="hidden shrink-0 text-[11px] text-neutral-500 sm:inline">
												{item.hint}
											</span>
											<span className="w-10 shrink-0 text-right text-[11px] text-neutral-600">
												{GROUP_LABEL[item.group]}
											</span>
										</li>
									);
								})
							)}
						</ul>
						<div className="flex gap-4 border-t border-neutral-800 px-3 py-1.5 text-[11px] text-neutral-500">
							<span>↑↓ move</span>
							<span>↵ open</span>
							<span>esc close</span>
						</div>
					</div>
				</div>
			) : null}
		</>
	);
}
