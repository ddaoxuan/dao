"use client";

import { useEffect, useState } from "react";

/** The headings that name a part of the page: the page title, section heads and article sections. */
const HEADINGS = "main h1, .hero h1, main h2";

/**
 * The status bar's section field: the last heading that has scrolled past the upper third of the viewport.
 * An IntersectionObserver over the headings triggers the update, so nothing runs on plain scroll.
 */
export function StatusSection() {
	const [section, setSection] = useState("");

	useEffect(() => {
		const root = document.querySelector(".sc");
		if (!root) return;
		const headings = Array.from(root.querySelectorAll<HTMLElement>(HEADINGS));
		if (!headings.length) return;

		const pick = () => {
			const line = window.innerHeight * 0.35;
			let current = headings[0];
			for (const heading of headings) {
				if (heading.getBoundingClientRect().top <= line) current = heading;
			}
			setSection((current.innerText || current.textContent || "").replace(/\s+/g, " ").trim());
		};

		// Any heading crossing the upper band (top 35% of the viewport) can change the answer.
		const observer = new IntersectionObserver(pick, { rootMargin: "0px 0px -65% 0px", threshold: [0, 1] });
		for (const heading of headings) observer.observe(heading);
		pick();
		return () => observer.disconnect();
	}, []);

	return (
		<span className="t-status__section">
			<b data-text={section || "top"} />
		</span>
	);
}
