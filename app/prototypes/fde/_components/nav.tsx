"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { BASE_PATH, nav } from "../_data/site";
import { focusRing } from "./focus";
import { StatusDot } from "./status-pill";

function currentFor(pathname: string, href: string) {
	if (pathname === href) return "page" as const;
	// A blog post sits under Blog: mark the section, not the page.
	if (href !== BASE_PATH && pathname.startsWith(`${href}/`)) return "true" as const;
	return undefined;
}

export function Nav() {
	const pathname = usePathname();

	return (
		<header className="sticky top-0 z-30 border-b border-white/[0.08] bg-black/70 backdrop-blur-md">
			<div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 sm:px-6">
				<Link
					href={BASE_PATH}
					className={`flex shrink-0 items-center gap-2 rounded-md font-mono text-[13px] text-neutral-200 ${focusRing}`}
				>
					<StatusDot tone="green" />
					<span>
						dawid<span className="hidden text-neutral-500 sm:inline">.daoxuan</span>
					</span>
				</Link>
				<nav aria-label="Primary" className="-mr-2 ml-auto overflow-x-auto">
					<ul className="flex items-center gap-0.5 sm:gap-1">
						{nav.map((item) => {
							const current = currentFor(pathname, item.href);
							return (
								<li key={item.href}>
									<Link
										href={item.href}
										aria-current={current}
										className="block whitespace-nowrap rounded-md px-2 py-1.5 text-[13px] text-neutral-400 outline-none transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-400 aria-[current]:bg-white/[0.08] aria-[current]:text-white sm:px-3"
									>
										{item.label}
									</Link>
								</li>
							);
						})}
					</ul>
				</nav>
			</div>
		</header>
	);
}
