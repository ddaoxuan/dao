import type { ReactNode } from "react";

import styles from "../zine.module.css";

// Shared class strings. They are full literals so Tailwind's scanner finds them.
export const display = "font-[family-name:var(--font-zine-display)] font-normal uppercase leading-[0.95]";
export const card = "border-4 border-black bg-white shadow-[6px_6px_0_0_#000]";
export const button =
	"inline-flex items-center gap-2 border-4 border-black px-4 py-2 font-extrabold uppercase tracking-wide shadow-[4px_4px_0_0_#000] motion-safe:transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_#000] active:translate-x-1 active:translate-y-1 active:shadow-none";

export const colors = {
	yellow: "bg-[#FFD60A] text-black",
	pink: "bg-[#FF4FA3] text-black",
	blue: "bg-[#2F5BFF] text-white",
	green: "bg-[#22D37A] text-black",
	orange: "bg-[#FF7A1A] text-black",
	lilac: "bg-[#B69CFF] text-black",
	white: "bg-white text-black",
} as const;

export type ZineColor = keyof typeof colors;

const tilts = {
	"-6": "-rotate-6",
	"-3": "-rotate-3",
	"-2": "-rotate-2",
	"2": "rotate-2",
	"3": "rotate-3",
	"6": "rotate-6",
} as const;

export type Tilt = keyof typeof tilts;

export function Sticker({
	children,
	color = "yellow",
	tilt = "-3",
	className = "",
}: {
	children: ReactNode;
	color?: ZineColor;
	tilt?: Tilt;
	className?: string;
}) {
	return (
		<span
			data-sticker=""
			className={`inline-block rounded-full border-[3px] border-black px-3 py-1 text-xs font-black uppercase tracking-wider shadow-[3px_3px_0_0_#000] ${colors[color]} ${tilts[tilt]} ${className}`}
		>
			{children}
		</span>
	);
}

export function Marquee({ items }: { items: string[] }) {
	const row = (
		<ul className="flex shrink-0 items-center">
			{items.map((item) => (
				<li key={item} className={`${display} flex items-center px-4 text-2xl sm:text-3xl`}>
					{item}
					<span className="pl-8 text-[#FF4FA3]">★</span>
				</li>
			))}
		</ul>
	);

	return (
		<div className={`${styles.marquee} border-y-4 border-black bg-[#FFD60A] py-3`}>
			<p className="sr-only">{items.join(", ")}</p>
			<div className={styles.track} data-marquee-track="" aria-hidden="true">
				{row}
				{row}
			</div>
		</div>
	);
}

export function PlaceholderNote({ children }: { children: ReactNode }) {
	return (
		<p className="inline-block border-[3px] border-dashed border-black bg-white px-3 py-1 text-sm font-bold">
			{children}
		</p>
	);
}
