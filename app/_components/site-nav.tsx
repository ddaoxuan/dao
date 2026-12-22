"use client";

import {
	NavigationMenu,
	NavigationMenuItem,
	NavigationMenuLink,
	NavigationMenuList,
} from "@ui-sdk/react/navigation-menu";
import Link from "next/link";

import { href } from "../_lib/site";

export type Section = "home" | "projects" | "about" | "dump";

const PAGES: { key: Exclude<Section, "home">; label: string; path: string }[] = [
	{ key: "projects", label: "Projects", path: "/projects" },
	{ key: "about", label: "About", path: "/about" },
	{ key: "dump", label: "Dump", path: "/dump" },
];

export function SiteNav({ current }: { current?: Section }) {
	return (
		<NavigationMenu aria-label="Site" className="site-nav">
			<NavigationMenuList>
				<NavigationMenuItem className="site-nav__home">
					<NavigationMenuLink render={<Link href={href()} />} current={current === "home"}>
						Dawid Dao Xuan
					</NavigationMenuLink>
				</NavigationMenuItem>
				{PAGES.map((page) => (
					<NavigationMenuItem key={page.key}>
						<NavigationMenuLink render={<Link href={href(page.path)} />} current={page.key === current}>
							{page.label}
						</NavigationMenuLink>
					</NavigationMenuItem>
				))}
			</NavigationMenuList>
		</NavigationMenu>
	);
}
