import type { Activity, ActivityStatus } from "../_data/activity";
import { StatusDot, type Tone } from "./status-pill";

const statusMeta: Record<ActivityStatus, { tone: Tone; label: string }> = {
	ready: { tone: "green", label: "Ready" },
	building: { tone: "amber", label: "Building" },
	queued: { tone: "neutral", label: "Queued" },
	"rolled-back": { tone: "red", label: "Rolled back" },
};

export function ActivityFeed({ items }: { items: Activity[] }) {
	return (
		<ol className="relative -mx-1 flex flex-col font-mono text-[12px]">
			{items.map((item) => {
				const meta = statusMeta[item.status];
				return (
					<li
						key={item.id}
						className="grid grid-cols-[3.25rem_1fr] gap-x-3 rounded-md px-1 py-2 hover:bg-white/[0.03] sm:grid-cols-[3.25rem_6.5rem_1fr]"
					>
						<span className="text-neutral-600 tabular-nums">{item.time}</span>
						<span className="flex items-center gap-1.5 text-neutral-400">
							<StatusDot tone={meta.tone} live={item.status === "building"} />
							{meta.label}
						</span>
						<span className="col-start-2 min-w-0 sm:col-start-3">
							<span className="text-sky-300/80">{item.scope}</span>{" "}
							<span className="break-words text-neutral-300">{item.message}</span>
						</span>
					</li>
				);
			})}
			<li className="px-1 pt-2 text-neutral-600">
				<span aria-hidden="true">$ </span>
				<span className="sr-only">Waiting for the next entry</span>
				<span aria-hidden="true" className="fde-caret inline-block h-3.5 w-1.5 translate-y-0.5 bg-neutral-500" />
			</li>
		</ol>
	);
}
