// Placeholder: a static track until a music API is wired in.
const track = {
	title: "Placeholder track",
	artist: "Some artist",
	progress: 0.42,
	elapsed: "1:48",
	length: "4:17",
};

const bars = [0, 1, 2, 3];

export function NowPlaying() {
	return (
		<div className="flex flex-1 flex-col justify-between gap-4">
			<div className="flex items-center gap-4">
				<div
					aria-hidden="true"
					className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-lg border border-white/10 bg-[conic-gradient(from_200deg,#0ea5e9,#6366f1,#10b981,#0ea5e9)]"
				>
					<span className="size-4 rounded-full border border-white/30 bg-black" />
				</div>
				<div className="min-w-0">
					<p className="truncate font-medium text-white">{track.title}</p>
					<p className="truncate text-sm text-neutral-400">{track.artist}</p>
				</div>
				<div aria-hidden="true" className="ml-auto flex h-5 items-end gap-[3px]">
					{bars.map((i) => (
						<span
							key={i}
							className="fde-eq-bar w-[3px] rounded-full bg-emerald-400"
							style={{ height: "100%", animationDelay: `${i * -0.27}s` }}
						/>
					))}
				</div>
			</div>
			<div>
				<div className="h-1 overflow-hidden rounded-full bg-white/10">
					<div
						className="h-full rounded-full bg-white/70"
						style={{ width: `${track.progress * 100}%` }}
					/>
				</div>
				<div className="mt-1.5 flex justify-between font-mono text-[11px] text-neutral-500 tabular-nums">
					<span>{track.elapsed}</span>
					<span>{track.length}</span>
				</div>
			</div>
		</div>
	);
}
