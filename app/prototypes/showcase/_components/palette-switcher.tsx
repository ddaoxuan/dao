"use client";

import { Tooltip, TooltipContent, TooltipTrigger } from "@ui-sdk/react/tooltip";
import Link from "next/link";

import { PALETTES, PALETTE_NOTES, type Palette } from "../palettes";

export function PaletteSwitcher({ palette, path, keep = "" }: { palette: Palette; path: string; keep?: string }) {
	return (
		<nav className="palettes" aria-label="Palette">
			<p className="palettes__label">Palette</p>
			<ul>
				{PALETTES.map((name) => (
					<li key={name}>
						<Tooltip type="description" delay={300}>
							<TooltipTrigger
								render={<Link href={`${path}?palette=${name}${keep}`} aria-current={name === palette ? "true" : undefined} />}
								className="palettes__swatch"
							>
								<span className="palettes__dot" data-theme={name} aria-hidden="true" />
								{name}
							</TooltipTrigger>
							<TooltipContent className="tooltip">{PALETTE_NOTES[name]}</TooltipContent>
						</Tooltip>
					</li>
				))}
			</ul>
		</nav>
	);
}
