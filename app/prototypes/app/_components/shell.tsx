"use client";

import {
	BookOpen,
	Briefcase,
	CircleUserRound,
	GitFork,
	LayoutDashboard,
	LaptopMinimal,
	Menu,
	Search,
	X,
	FolderGit2,
	type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import {
	useCallback,
	useEffect,
	useId,
	useMemo,
	useRef,
	useState,
	type ReactNode,
} from "react";

import portrait from "../_images/portrait.jpg";
import { linkIcons } from "./icons";
import {
	commands,
	filterCommands,
	links,
	profile,
	sections,
	type Command,
	type SectionId,
} from "../_data/site";

const sectionIcons: Record<SectionId, LucideIcon> = {
	overview: LayoutDashboard,
	work: Briefcase,
	"open-source": GitFork,
	projects: FolderGit2,
	writing: BookOpen,
	setup: LaptopMinimal,
	about: CircleUserRound,
};


/** Tracks which section sits under the top bar, for the sidebar and the breadcrumb. */
function useCurrentSection(): SectionId {
	const [current, setCurrent] = useState<SectionId>("overview");
	useEffect(() => {
		let frame = 0;
		const measure = () => {
			frame = 0;
			const root = document.documentElement;
			// At the very bottom the last sections may be too short to reach the line.
			if (window.innerHeight + window.scrollY >= root.scrollHeight - 4) {
				setCurrent(sections[sections.length - 1].id);
				return;
			}
			// The current section is the last one whose top has passed a line
			// a little under the top bar.
			const line = 160;
			let next: SectionId = sections[0].id;
			for (const s of sections) {
				const el = document.getElementById(s.id);
				if (el && el.getBoundingClientRect().top <= line) next = s.id;
			}
			setCurrent(next);
		};
		const onScroll = () => {
			if (!frame) frame = requestAnimationFrame(measure);
		};
		measure();
		window.addEventListener("scroll", onScroll, { passive: true });
		window.addEventListener("resize", onScroll);
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener("scroll", onScroll);
			window.removeEventListener("resize", onScroll);
		};
	}, []);
	return current;
}

function go(cmd: Command) {
	if (cmd.external) {
		window.open(cmd.href, "_blank", "noopener,noreferrer");
		return;
	}
	const el = document.querySelector<HTMLElement>(cmd.href);
	if (!el) return;
	const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
	history.replaceState(null, "", cmd.href);
	// Move focus to the section so keyboard users continue from there.
	el.focus({ preventScroll: true });
}

function CommandPalette({
	open,
	onClose,
}: {
	open: boolean;
	onClose: () => void;
}) {
	const dialogRef = useRef<HTMLDialogElement>(null);
	const inputRef = useRef<HTMLInputElement>(null);
	const [query, setQuery] = useState("");
	const [active, setActive] = useState(0);
	const listId = useId();
	const results = useMemo(() => filterCommands(commands, query), [query]);

	useEffect(() => {
		const d = dialogRef.current;
		if (!d) return;
		if (open && !d.open) {
			setQuery("");
			setActive(0);
			d.showModal();
			inputRef.current?.focus();
		} else if (!open && d.open) {
			d.close();
		}
	}, [open]);

	useEffect(() => setActive(0), [query]);

	useEffect(() => {
		document
			.getElementById(`${listId}-${active}`)
			?.scrollIntoView({ block: "nearest" });
	}, [active, listId]);

	const run = (cmd: Command | undefined) => {
		if (!cmd) return;
		onClose();
		// Let the dialog close and return focus before moving it again.
		requestAnimationFrame(() => go(cmd));
	};

	const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
		if (e.key === "ArrowDown") {
			e.preventDefault();
			setActive((i) => (results.length ? (i + 1) % results.length : 0));
		} else if (e.key === "ArrowUp") {
			e.preventDefault();
			setActive((i) => (results.length ? (i - 1 + results.length) % results.length : 0));
		} else if (e.key === "Home") {
			e.preventDefault();
			setActive(0);
		} else if (e.key === "End") {
			e.preventDefault();
			setActive(Math.max(0, results.length - 1));
		} else if (e.key === "Enter") {
			e.preventDefault();
			run(results[active]);
		}
	};

	let lastGroup = "";

	return (
		<dialog
			ref={dialogRef}
			className="palette"
			aria-label="Command menu"
			onClose={onClose}
			onCancel={onClose}
			onClick={(e) => {
				if (e.target === dialogRef.current) onClose();
			}}
		>
			<div className="palette__box">
				<div className="palette__field">
					<Search size={16} aria-hidden="true" />
					<input
						ref={inputRef}
						type="text"
						role="combobox"
						aria-expanded="true"
						aria-controls={listId}
						aria-autocomplete="list"
						aria-activedescendant={results.length ? `${listId}-${active}` : undefined}
						aria-label="Jump to a section or link"
						placeholder="Jump to a section or link"
						autoComplete="off"
						spellCheck={false}
						value={query}
						onChange={(e) => setQuery(e.target.value)}
						onKeyDown={onKeyDown}
					/>
					<kbd>esc</kbd>
				</div>
				<ul id={listId} role="listbox" aria-label="Results" className="palette__list">
					{results.map((cmd, i) => {
						const heading = cmd.group !== lastGroup ? cmd.group : null;
						lastGroup = cmd.group;
						return (
							<li
								key={cmd.id}
								id={`${listId}-${i}`}
								role="option"
								aria-selected={i === active}
								data-group={heading ?? undefined}
								className="palette__item"
								onMouseMove={() => setActive(i)}
								onClick={() => run(cmd)}
							>
								<span className="palette__label">{cmd.label}</span>
								{cmd.hint ? <span className="palette__hint">{cmd.hint}</span> : null}
							</li>
						);
					})}
				</ul>
				{results.length === 0 ? (
					<p className="palette__empty" role="status">
						Nothing matches “{query}”. Try a section name, such as Projects.
					</p>
				) : null}
				<p className="palette__foot">
					<span>
						<kbd>↑</kbd> <kbd>↓</kbd> to move
					</span>
					<span>
						<kbd>enter</kbd> to open
					</span>
				</p>
			</div>
		</dialog>
	);
}

export function Shell({ children }: { children: ReactNode }) {
	const current = useCurrentSection();
	const [paletteOpen, setPaletteOpen] = useState(false);
	const [menuOpen, setMenuOpen] = useState(false);
	const [mac, setMac] = useState(true);
	const menuButton = useRef<HTMLButtonElement>(null);

	useEffect(() => {
		setMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));
		const onKey = (e: KeyboardEvent) => {
			if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
				e.preventDefault();
				setMenuOpen(false);
				setPaletteOpen((o) => !o);
			}
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, []);

	useEffect(() => {
		if (!menuOpen) return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === "Escape") {
				setMenuOpen(false);
				menuButton.current?.focus();
			}
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [menuOpen]);

	const closePalette = useCallback(() => setPaletteOpen(false), []);
	const currentLabel = sections.find((s) => s.id === current)?.label;

	return (
		<div className="shell">
			<a className="skip" href="#overview">
				Skip to content
			</a>

			<aside className="sidebar" id="sidebar" data-open={menuOpen || undefined}>
				<a className="ident" href="#overview" aria-label={`${profile.name}, overview`}>
					<Image src={portrait} alt="" width={28} height={28} className="ident__img" />
					<span className="ident__text">
						<span className="ident__name">{profile.name}</span>
						<span className="ident__meta">daoxuan.dev</span>
					</span>
				</a>

				<nav aria-label="Sections" className="nav">
					<ul>
						{sections.map((s) => {
							const Icon = sectionIcons[s.id];
							const on = s.id === current;
							return (
								<li key={s.id}>
									<a
										href={`#${s.id}`}
										aria-current={on ? "true" : undefined}
										onClick={(e) => {
											e.preventDefault();
											setMenuOpen(false);
											go({ id: s.id, label: s.label, group: "Go to", href: `#${s.id}` });
										}}
									>
										<Icon size={16} aria-hidden="true" />
										<span>{s.label}</span>
										{s.count ? <span className="nav__count">{s.count}</span> : null}
									</a>
								</li>
							);
						})}
					</ul>
				</nav>

				<div className="sidebar__links">
					<p className="sidebar__label" id="links-label">
						Elsewhere
					</p>
					<ul aria-labelledby="links-label">
						{links.map((l) => {
							const Icon = linkIcons[l.kind];
							return (
								<li key={l.kind}>
									{l.href ? (
										<a href={l.href} target="_blank" rel="noopener noreferrer">
											<Icon size={16} aria-hidden="true" />
											<span>{l.label}</span>
										</a>
									) : (
										<span className="is-pending">
											<Icon size={16} aria-hidden="true" />
											<span>{l.label}</span>
											<span className="nav__count">soon</span>
										</span>
									)}
								</li>
							);
						})}
					</ul>
				</div>
			</aside>

			<div className="main">
				<header className="topbar">
					<button
						ref={menuButton}
						type="button"
						className="iconbtn topbar__menu"
						aria-expanded={menuOpen}
						aria-controls="sidebar"
						aria-label={menuOpen ? "Close sections" : "Open sections"}
						onClick={() => setMenuOpen((o) => !o)}
					>
						{menuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
					</button>
					<p className="crumbs">
						<span className="crumbs__root">{profile.name}</span>
						<span className="crumbs__sep" aria-hidden="true">
							/
						</span>
						<span className="crumbs__here">{currentLabel}</span>
					</p>
					<button
						type="button"
						className="jump"
						aria-haspopup="dialog"
						onClick={() => setPaletteOpen(true)}
					>
						<Search size={16} aria-hidden="true" />
						<span className="jump__label">Jump to…</span>
						<kbd className="jump__kbd" aria-label={mac ? "Command K" : "Control K"}>
							{mac ? "⌘" : "Ctrl"}&nbsp;K
						</kbd>
					</button>
				</header>

				{children}
			</div>

			<CommandPalette open={paletteOpen} onClose={closePalette} />
		</div>
	);
}
