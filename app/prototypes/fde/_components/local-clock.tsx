"use client";

import { useSyncExternalStore } from "react";

import { LOCATION } from "../_data/site";
import { StatusPill } from "./status-pill";

function subscribe(onTick: () => void) {
	const id = window.setInterval(onTick, 1000);
	return () => window.clearInterval(id);
}

// Whole seconds, so the snapshot stays equal between ticks.
const getSnapshot = () => Math.floor(Date.now() / 1000);
// The server renders no time, so the first client render matches the HTML.
const getServerSnapshot = () => null;

const timeFormat = new Intl.DateTimeFormat("en-GB", {
	timeZone: LOCATION.timeZone,
	hour: "2-digit",
	minute: "2-digit",
	second: "2-digit",
	hourCycle: "h23",
});

const dateFormat = new Intl.DateTimeFormat("en-GB", {
	timeZone: LOCATION.timeZone,
	weekday: "long",
	day: "numeric",
	month: "long",
});

const zoneFormat = new Intl.DateTimeFormat("en-GB", {
	timeZone: LOCATION.timeZone,
	timeZoneName: "shortOffset",
});

const hourFormat = new Intl.DateTimeFormat("en-GB", {
	timeZone: LOCATION.timeZone,
	hour: "2-digit",
	hourCycle: "h23",
});

export function LocalClock() {
	const seconds = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
	const now = seconds === null ? null : new Date(seconds * 1000);

	const time = now ? timeFormat.format(now) : "--:--:--";
	const [hh, mm, ss] = time.split(":");
	const hour = now ? Number(hourFormat.format(now)) : null;
	const working = hour !== null && hour >= 9 && hour < 18;
	const zone = now
		? (zoneFormat.formatToParts(now).find((p) => p.type === "timeZoneName")?.value ?? "")
		: "";

	return (
		<div className="flex flex-1 flex-col justify-between gap-4">
			<div>
				<p className="font-mono text-4xl font-medium tabular-nums tracking-tight text-white sm:text-5xl">
					<time dateTime={now?.toISOString()}>
						{hh}
						<span className="text-neutral-600">:</span>
						{mm}
						<span className="text-neutral-600">:</span>
						<span className="text-neutral-400">{ss}</span>
					</time>
				</p>
				<p className="mt-2 text-sm text-neutral-400">
					{now ? dateFormat.format(now) : " "}
				</p>
			</div>
			<div className="flex flex-wrap items-center gap-2">
				{hour === null ? (
					<StatusPill tone="neutral">syncing</StatusPill>
				) : working ? (
					<StatusPill tone="green" live>
						working hours
					</StatusPill>
				) : (
					<StatusPill tone="amber">after hours</StatusPill>
				)}
				<span className="font-mono text-[11px] text-neutral-500">
					{LOCATION.timeZone}
					{zone ? ` · ${zone}` : ""}
				</span>
			</div>
		</div>
	);
}
