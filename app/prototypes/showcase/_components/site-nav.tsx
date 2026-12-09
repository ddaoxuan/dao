"use client";

import {
	NavigationMenu,
	NavigationMenuItem,
	NavigationMenuLink,
	NavigationMenuList,
} from "@ui-sdk/react/navigation-menu";
import Link from "next/link";

import { href } from "../_lib/site";
import type { Palette } from "../palettes";
import { usePage } from "./page-context";

export type Section = "home" | "projects" | "about" | "dump";

const PAGES: { key: Exclude<Section, "home">; label: string; path: string }[] = [
	{ key: "projects", label: "Projects", path: "/projects" },
	{ key: "about", label: "About", path: "/about" },
	{ key: "dump", label: "Dump", path: "/dump" },
];

export function SiteNav({ palette, current }: { palette: Palette; current: Section }) {
	// The frame comes from the Shell, so every hero variant keeps it without passing it down.
	const view = { palette, frame: usePage().frame };
	return (
		<NavigationMenu aria-label="Site" className="site-nav">
			<NavigationMenuList>
				<NavigationMenuItem className="site-nav__home">
					<NavigationMenuLink render={<Link href={href(view)} />} current={current === "home"}>
						Dawid Dao Xuan
					</NavigationMenuLink>
				</NavigationMenuItem>
				{PAGES.map((page) => (
					<NavigationMenuItem key={page.key}>
						<NavigationMenuLink render={<Link href={href(view, page.path)} />} current={page.key === current}>
							{page.label}
						</NavigationMenuLink>
					</NavigationMenuItem>
				))}
			</NavigationMenuList>
		</NavigationMenu>
	);
}
