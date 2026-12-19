import { Github, Linkedin } from "lucide-react";

import { SOCIAL } from "../_data/profile";

/** X's current mark; this lucide-react version only ships the old Twitter bird. */
function XMark() {
	return (
		<svg className="social__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
			<path
				fill="currentColor"
				d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"
			/>
		</svg>
	);
}

const ICONS = {
	X: <XMark />,
	GitHub: <Github className="social__icon" aria-hidden="true" focusable="false" strokeWidth={2} />,
	LinkedIn: <Linkedin className="social__icon" aria-hidden="true" focusable="false" strokeWidth={2} />,
} as const;

/** One compact row of icon + handle links. The handle is the visible text; the network is the accessible name. */
export function SocialRow({ className = "" }: { className?: string }) {
	return (
		<ul className={`social ${className}`}>
			{SOCIAL.map((link) => (
				<li key={link.label}>
					<a href={link.href} target="_blank" rel="noopener noreferrer" aria-label={link.label}>
						{ICONS[link.label]}
						<span>{link.handle}</span>
					</a>
				</li>
			))}
		</ul>
	);
}
