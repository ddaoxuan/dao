"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { BASE } from "../content";

const items = [
	{ n: "00", label: "Index", href: BASE, match: (p: string) => p === BASE },
	{
		n: "01",
		label: "Writing",
		href: `${BASE}/blog`,
		match: (p: string) => p.startsWith(`${BASE}/blog`),
	},
	{
		n: "02",
		label: "Now",
		href: `${BASE}/now`,
		match: (p: string) => p.startsWith(`${BASE}/now`),
	},
	{ n: "03", label: "Work", href: `${BASE}#work`, match: () => false },
];

export function Nav() {
	const pathname = usePathname();

	return (
		<nav aria-label="Main">
			<ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
				{items.map((item) => {
					const active = item.match(pathname);
					return (
						<li key={item.label}>
							<Link
								href={item.href}
								aria-current={active ? "page" : undefined}
								className={`group inline-flex items-baseline gap-1.5 hover:text-[var(--ed-accent)] ${
									active ? "underline decoration-1 underline-offset-[6px]" : ""
								}`}
							>
								<span className="font-mono text-[11px] text-[var(--ed-accent)]">
									{item.n}
								</span>
								<span>{item.label}</span>
							</Link>
						</li>
					);
				})}
			</ul>
		</nav>
	);
}
