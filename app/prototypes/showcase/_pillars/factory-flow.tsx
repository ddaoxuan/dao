import type { CSSProperties } from "react";

import "./flow.css";

type Step = { label: string; tone?: "agent" | "gate" | "merge" };

const STEPS: Step[] = [
	{ label: "Spec" },
	{ label: "Agent", tone: "agent" },
	{ label: "Pull request" },
	{ label: "CI" },
	{ label: "Review", tone: "gate" },
	{ label: "Merge", tone: "merge" },
];

const LABEL =
	"Diagram of a software factory: a spec goes to a coding agent, which opens a pull request; CI runs checks; a person reviews and either sends changes back to the agent or merges.";

/** A small filled arrowhead with its tip at (x, y), pointing right, down or left. */
function head(x: number, y: number, dir: "right" | "down" | "left") {
	if (dir === "right") return `M${x - 8} ${y - 5}L${x} ${y}L${x - 8} ${y + 5}Z`;
	if (dir === "left") return `M${x + 8} ${y - 5}L${x} ${y}L${x + 8} ${y + 5}Z`;
	return `M${x - 5} ${y - 8}L${x} ${y}L${x + 5} ${y - 8}Z`;
}

const step = (i: number) => ({ "--i": i }) as CSSProperties;

/* Horizontal: 840 x 156 user units, text at 16 units, shown from a 40rem wide box (>= 12px rendered). */
const H = { w: 112, h: 56, gap: 30, x0: 8, y: 60 };
const hx = (i: number) => H.x0 + i * (H.w + H.gap);

function Horizontal() {
	const cy = H.y + H.h / 2;
	const review = hx(4) + H.w / 2;
	const agent = hx(1) + H.w / 2;
	return (
		<svg className="flow__svg flow__svg--h" viewBox="0 0 840 156" aria-hidden="true" focusable="false">
			{STEPS.map((s, i) => (
				<g key={s.label} className="flow__step" style={step(i)}>
					{i > 0 ? (
						<>
							<line className="flow__line" x1={hx(i) - H.gap + 3} y1={cy} x2={hx(i) - 6} y2={cy} />
							<path className="flow__head" d={head(hx(i) - 2, cy, "right")} />
						</>
					) : null}
					<rect
						className={`flow__box${s.tone ? ` flow__box--${s.tone}` : ""}`}
						x={hx(i)}
						y={H.y}
						width={H.w}
						height={H.h}
						rx={10}
					/>
					<text className={`flow__label${s.tone ? ` flow__label--${s.tone}` : ""}`} x={hx(i) + H.w / 2} y={cy}>
						{s.label}
					</text>
					{s.tone === "gate" ? (
						<>
							<path className="flow__line flow__line--back" d={`M${review} ${H.y - 4}V26H${agent}V${H.y - 8}`} />
							<path className="flow__head flow__head--back" d={head(agent, H.y - 3, "down")} />
							<text className="flow__note" x={(review + agent) / 2} y={14}>
								changes
							</text>
							<text className="flow__note flow__note--gate" x={review} y={H.y + H.h + 22}>
								a person
							</text>
						</>
					) : null}
				</g>
			))}
		</svg>
	);
}

/* Vertical: 360 x 366 user units, shown under 40rem at up to 360px wide. */
const V = { w: 160, h: 40, gap: 22, x: 100, y0: 8 };
const vy = (i: number) => V.y0 + i * (V.h + V.gap);

function Vertical() {
	const cx = V.x + V.w / 2;
	const review = vy(4) + V.h / 2;
	const agent = vy(1) + V.h / 2;
	return (
		<svg className="flow__svg flow__svg--v" viewBox="0 0 360 366" aria-hidden="true" focusable="false">
			{STEPS.map((s, i) => (
				<g key={s.label} className="flow__step" style={step(i)}>
					{i > 0 ? (
						<>
							<line className="flow__line" x1={cx} y1={vy(i) - V.gap + 3} x2={cx} y2={vy(i) - 6} />
							<path className="flow__head" d={head(cx, vy(i) - 2, "down")} />
						</>
					) : null}
					<rect
						className={`flow__box${s.tone ? ` flow__box--${s.tone}` : ""}`}
						x={V.x}
						y={vy(i)}
						width={V.w}
						height={V.h}
						rx={9}
					/>
					<text className={`flow__label${s.tone ? ` flow__label--${s.tone}` : ""}`} x={cx} y={vy(i) + V.h / 2}>
						{s.label}
					</text>
					{s.tone === "gate" ? (
						<>
							<path className="flow__line flow__line--back" d={`M${V.x - 4} ${review}H74V${agent}H${V.x - 8}`} />
							<path className="flow__head flow__head--back" d={head(V.x - 3, agent, "right")} />
							<text className="flow__note flow__note--end" x={66} y={(review + agent) / 2}>
								changes
							</text>
							<text className="flow__note flow__note--start flow__note--gate" x={V.x + V.w + 12} y={review}>
								a person
							</text>
						</>
					) : null}
				</g>
			))}
		</svg>
	);
}

/**
 * The software factory as a diagram: Spec, Agent, Pull request, CI, Review, Merge.
 * Horizontal when its box is at least 40rem wide, vertical below that (a container query),
 * so it reads the same in a wide panel, a narrow column or on a phone.
 */
export function FactoryFlow({ className = "" }: { className?: string }) {
	return (
		<div className={`flow diagram ${className}`.trim()} role="img" aria-label={LABEL}>
			<Horizontal />
			<Vertical />
		</div>
	);
}
