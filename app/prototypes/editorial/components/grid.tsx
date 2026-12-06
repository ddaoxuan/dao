import type { ReactNode } from "react";

/** Page width container with the side gutters. */
export function Container({
	children,
	className = "",
}: {
	children: ReactNode;
	className?: string;
}) {
	return (
		<div className={`mx-auto w-full max-w-[1440px] px-4 sm:px-8 ${className}`}>
			{children}
		</div>
	);
}

/**
 * A numbered section: hairline rule on top, number and label in the left
 * rail (3 of 12 columns), content in the remaining 9. One column on mobile.
 */
export function Section({
	n,
	label,
	id,
	children,
}: {
	n: string;
	label: string;
	id?: string;
	children: ReactNode;
}) {
	const headingId = `${id ?? label.toLowerCase()}-heading`;
	return (
		<section id={id} aria-labelledby={headingId} className="scroll-mt-8">
			<Container>
				<div className="grid grid-cols-1 gap-x-6 gap-y-6 border-t border-[var(--ed-rule)] pt-4 pb-16 md:grid-cols-12 md:pb-24">
					<div className="md:col-span-3">
						<h2
							id={headingId}
							className="flex items-baseline gap-3 text-sm font-medium"
						>
							<span className="font-mono text-[var(--ed-accent)]">{n}</span>
							<span>{label}</span>
						</h2>
					</div>
					<div className="min-w-0 md:col-span-9">{children}</div>
				</div>
			</Container>
		</section>
	);
}

/** Small mono tag that flags sample content. */
export function SampleTag({ children = "Sample" }: { children?: ReactNode }) {
	return (
		<span className="inline-block border border-current px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-neutral-500">
			{children}
		</span>
	);
}
