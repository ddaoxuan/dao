import type { ReactNode } from "react";

import { BASE_PATH } from "../_data/profile";

/** A fact the owner has not given yet: a quiet blank, listed in the PR. */
export function Fill({ name, children }: { name: string; children: string }) {
	return (
		<span className="fill" data-fill={name}>
			{children}
		</span>
	);
}

export function Container({ children, className }: { children: ReactNode; className?: string }) {
	return <div className={className ? `container ${className}` : "container"}>{children}</div>;
}

export const path = (sub = "") => `${BASE_PATH}${sub}`;
