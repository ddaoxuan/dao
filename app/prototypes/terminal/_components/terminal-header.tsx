"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BASE, profile, sections } from "../content";
import { CommandPalette } from "./command-palette";
import { focusRing } from "./styles";

const NAV = [{ label: "~", href: BASE }, ...sections.map((s) => ({ label: s.id, href: s.href }))];

// "/prototypes/terminal/blog/foo" -> "~/blog/foo"
function toPath(pathname: string): string {
	const rest = pathname.startsWith(BASE) ? pathname.slice(BASE.length) : pathname;
	return `~${rest.replace(/\/$/, "")}`;
}

export function TerminalHeader() {
	const pathname = usePathname();

	function isCurrent(href: string): boolean {
		if (href === BASE) return pathname === BASE || pathname === `${BASE}/`;
		return pathname === href || pathname.startsWith(`${href}/`);
	}

	return (
		<header className="border-b border-neutral-800">
			<div className="flex items-center gap-3 px-4 py-2.5">
				<div aria-hidden="true" className="hidden shrink-0 gap-1.5 sm:flex">
					<span className="size-2.5 rounded-full bg-neutral-700" />
					<span className="size-2.5 rounded-full bg-neutral-700" />
					<span className="size-2.5 rounded-full bg-neutral-700" />
				</div>
				<p className="min-w-0 flex-1 truncate text-center text-[12px] text-neutral-500">
					<span className="hidden sm:inline">
						{profile.handle}@{profile.host}:
					</span>
					<span className="text-neutral-300">{toPath(pathname)}</span>
					<span className="hidden sm:inline"> — zsh</span>
				</p>
				<div className="shrink-0">
					<CommandPalette />
				</div>
			</div>
			<nav aria-label="Main" className="border-t border-neutral-900 px-2 sm:px-3">
				<ul className="flex flex-wrap text-[13px]">
					{NAV.map((item) => {
						const current = isCurrent(item.href);
						return (
							<li key={item.href}>
								<Link
									href={item.href}
									aria-current={current ? "page" : undefined}
									className={`${focusRing} relative -mb-px inline-block px-2.5 py-2 transition-colors sm:px-3 ${
										current
											? "text-neutral-100 shadow-[inset_0_-1px_0_0] shadow-emerald-400"
											: "text-neutral-500 hover:text-neutral-200"
									}`}
								>
									{item.label === "~" ? "~/" : `${item.label}/`}
								</Link>
							</li>
						);
					})}
				</ul>
			</nav>
		</header>
	);
}
