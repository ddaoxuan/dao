import type { ReactNode } from "react";

export type Tone = "green" | "amber" | "sky" | "red" | "neutral";

const dotColor: Record<Tone, string> = {
	green: "bg-emerald-400",
	amber: "bg-amber-400",
	sky: "bg-sky-400",
	red: "bg-rose-400",
	neutral: "bg-neutral-500",
};

const pillColor: Record<Tone, string> = {
	green: "border-emerald-400/20 bg-emerald-400/[0.08] text-emerald-300",
	amber: "border-amber-400/20 bg-amber-400/[0.08] text-amber-300",
	sky: "border-sky-400/20 bg-sky-400/[0.08] text-sky-300",
	red: "border-rose-400/20 bg-rose-400/[0.08] text-rose-300",
	neutral: "border-white/10 bg-white/[0.04] text-neutral-300",
};

export function StatusDot({ tone, live = false }: { tone: Tone; live?: boolean }) {
	return (
		<span aria-hidden="true" className="relative inline-flex size-2 shrink-0">
			{live ? (
				<span
					className={`fde-ping absolute inline-flex size-full rounded-full ${dotColor[tone]}`}
				/>
			) : null}
			<span className={`relative inline-flex size-2 rounded-full ${dotColor[tone]}`} />
		</span>
	);
}

export function StatusPill({
	tone,
	live = false,
	children,
}: {
	tone: Tone;
	live?: boolean;
	children: ReactNode;
}) {
	return (
		<span
			className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[11px] leading-5 tracking-tight ${pillColor[tone]}`}
		>
			<StatusDot tone={tone} live={live} />
			{children}
		</span>
	);
}
