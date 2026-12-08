"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { BASE } from "../_content/base";

const items = [
	{ href: BASE, label: "Home", matches: (p: string) => p === BASE },
	{ href: `${BASE}/blog`, label: "Blog", matches: (p: string) => p.startsWith(`${BASE}/blog`) },
	{ href: `${BASE}/notes`, label: "Garden", matches: (p: string) => p.startsWith(`${BASE}/notes`) },
	{ href: `${BASE}/bookshelf`, label: "Bookshelf", matches: (p: string) => p.startsWith(`${BASE}/bookshelf`) },
];

export function Nav() {
	const pathname = usePathname().replace(/\/$/, "");
	return (
		<nav aria-label="Main" className="g-nav">
			<ul className="flex flex-wrap gap-x-5 gap-y-1">
				{items.map((item) => (
					<li key={item.href}>
						<Link href={item.href} aria-current={item.matches(pathname) ? "page" : undefined}>
							{item.label}
						</Link>
					</li>
				))}
			</ul>
		</nav>
	);
}
