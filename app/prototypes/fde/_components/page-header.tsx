import type { ReactNode } from "react";

export function PageHeader({
	eyebrow,
	title,
	children,
}: {
	eyebrow: string;
	title: string;
	children?: ReactNode;
}) {
	return (
		<div className="fde-rise mb-10 border-b border-white/[0.08] pb-8">
			<p className="font-mono text-[11px] uppercase tracking-[0.14em] text-sky-300/80">
				{eyebrow}
			</p>
			<h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
				{title}
			</h1>
			{children ? (
				<div className="mt-3 max-w-2xl text-pretty text-neutral-400">{children}</div>
			) : null}
		</div>
	);
}
