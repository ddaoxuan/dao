import type { ReactNode } from "react";

export function BentoCard({
	label,
	meta,
	index = 0,
	className = "",
	children,
}: {
	label: string;
	meta?: ReactNode;
	index?: number;
	className?: string;
	children: ReactNode;
}) {
	return (
		<section
			aria-label={label}
			style={{ "--fde-i": index } as React.CSSProperties}
			className={`fde-card fde-rise relative flex flex-col overflow-hidden rounded-xl border border-white/[0.08] p-5 transition-colors hover:border-white/[0.16] ${className}`}
		>
			<header className="mb-4 flex items-center justify-between gap-3">
				<h2 className="font-mono text-[11px] uppercase tracking-[0.14em] text-neutral-500">
					{label}
				</h2>
				{meta}
			</header>
			{children}
		</section>
	);
}
