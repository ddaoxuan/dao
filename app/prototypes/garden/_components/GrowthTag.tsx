import type { Stage } from "../_content";

const glyphs: Record<Stage, React.ReactNode> = {
	seedling: <path d="M12 21v-8m0 0c0-4-3-6-7-6 0 4 3 6 7 6Zm0-1c0-3 2-5 6-5 0 3-2 5-6 5Z" />,
	budding: <path d="M12 21v-7m0 0c-3 0-5-2.5-5-6 2 0 3.5 1 5 3 1.5-2 3-3 5-3 0 3.5-2 6-5 6Zm-5 4c-2 0-3-1-3.5-3 2 0 3 .5 3.5 3Z" />,
	evergreen: <path d="M12 3 6 11h3l-4 5h4l-3 4h12l-3-4h4l-4-5h3l-6-8Zm0 17v2" />,
};

export function GrowthTag({ stage }: { stage: Stage }) {
	return (
		<span className="g-tag">
			<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
				{glyphs[stage]}
			</svg>
			{stage}
		</span>
	);
}
