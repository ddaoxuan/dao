import Link from "next/link";
import type { ReactNode } from "react";

import { BASE_PATH } from "../_data/profile";

export function isTodo(text: string): boolean {
	return text.startsWith("TODO");
}

/** A visibly marked placeholder for copy the owner has not supplied yet. */
export function Todo({ children }: { children: string }) {
	return (
		<span className="pf-todo" data-todo="">
			{children}
		</span>
	);
}

/** Renders a string, or a placeholder if the string is a TODO. */
export function Copy({ text }: { text: string }) {
	return isTodo(text) ? <Todo>{text}</Todo> : <>{text}</>;
}

export function Container({ children }: { children: ReactNode }) {
	return <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">{children}</div>;
}

export function Section({
	id,
	title,
	lead,
	children,
}: {
	id: string;
	title: string;
	/** Answer-first sentence that opens the section. */
	lead: string;
	children?: ReactNode;
}) {
	const headingId = `${id}-heading`;
	return (
		<section
			id={id}
			aria-labelledby={headingId}
			className="scroll-mt-20 border-t border-(--pf-border) py-14 sm:py-20"
		>
			<Container>
				<h2
					id={headingId}
					className="text-sm font-medium tracking-wide text-(--pf-accent) uppercase"
				>
					{title}
				</h2>
				<p className="mt-3 text-xl leading-snug font-medium tracking-tight sm:text-2xl">
					{lead}
				</p>
				{children ? <div className="mt-8">{children}</div> : null}
			</Container>
		</section>
	);
}

const buttonBase =
	"inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-medium";

export function ButtonLink({
	href,
	children,
	variant = "primary",
}: {
	href: string;
	children: ReactNode;
	variant?: "primary" | "secondary";
}) {
	const styles =
		variant === "primary"
			? "bg-(--pf-accent) text-(--pf-accent-fg) hover:opacity-90"
			: "border border-(--pf-border) bg-(--pf-surface) hover:border-(--pf-accent)";
	return (
		<Link href={href} className={`${buttonBase} ${styles}`}>
			{children}
		</Link>
	);
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
	return (
		<Link
			href={href}
			className="font-medium text-(--pf-accent) underline decoration-1 underline-offset-4 hover:decoration-2"
		>
			{children}
		</Link>
	);
}

export const path = (sub = "") => `${BASE_PATH}${sub}`;
