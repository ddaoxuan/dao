"use client";

import {
	NavigationMenu,
	NavigationMenuItem,
	NavigationMenuLink,
	NavigationMenuList,
} from "@ui-sdk/react/navigation-menu";
import Link from "next/link";

import type { Palette } from "../palettes";
import { href } from "../_lib/site";

export type Section = "home" | "work" | "projects" | "blog" | "uses";

const ITEMS: { key: Section | "about"; label: string; path: string }[] = [
	{ key: "work", label: "Work", path: "#work" },
	{ key: "projects", label: "Projects", path: "#projects" },
	{ key: "blog", label: "Writing", path: "/blog" },
	{ key: "uses", label: "Uses", path: "/uses" },
	{ key: "about", label: "About", path: "#about" },
];

export function SiteNav({ palette, current }: { palette: Palette; current: Section }) {
	return (
		<NavigationMenu aria-label="Site" className="site-nav">
			<NavigationMenuList>
				{current !== "home" ? (
					<NavigationMenuItem className="site-nav__home">
						<NavigationMenuLink render={<Link href={href(palette)} />}>Dawid Daoxuan</NavigationMenuLink>
					</NavigationMenuItem>
				) : null}
				{ITEMS.map((item) => (
					<NavigationMenuItem key={item.key}>
						<NavigationMenuLink
							render={<Link href={href(palette, item.path)} />}
							current={item.key === current}
						>
							{item.label}
						</NavigationMenuLink>
					</NavigationMenuItem>
				))}
			</NavigationMenuList>
		</NavigationMenu>
	);
}
