"use client";

import { Moon, Sun } from "lucide-react";

import { MODE_KEY } from "./mode";

function currentMode(): "dark" | "light" {
	const set = document.documentElement.dataset.mode;
	if (set === "dark" || set === "light") return set;
	return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function ModeToggle() {
	return (
		<button
			type="button"
			className="mode"
			aria-label="Switch between light and dark mode"
			onClick={() => {
				const next = currentMode() === "dark" ? "light" : "dark";
				document.documentElement.dataset.mode = next;
				try {
					localStorage.setItem(MODE_KEY, next);
				} catch {
					// Private mode or blocked storage: the switch still works for this visit.
				}
			}}
		>
			<Sun className="mode__icon mode__icon--sun" aria-hidden="true" size={20} />
			<Moon className="mode__icon mode__icon--moon" aria-hidden="true" size={20} />
		</button>
	);
}
