"use client";

import { useSyncExternalStore } from "react";

const TIME_ZONE = "Europe/London";

function subscribe(onTick: () => void) {
	const id = window.setInterval(onTick, 1000);
	return () => window.clearInterval(id);
}

// Whole seconds, so the snapshot is stable between ticks.
const getSnapshot = () => Math.floor(Date.now() / 1000);
// The server renders no time, so the first client render matches the HTML.
const getServerSnapshot = () => null;

const time = new Intl.DateTimeFormat("en-GB", {
	timeZone: TIME_ZONE,
	hour: "2-digit",
	minute: "2-digit",
	second: "2-digit",
	hourCycle: "h23",
});
const day = new Intl.DateTimeFormat("en-GB", {
	timeZone: TIME_ZONE,
	weekday: "long",
	day: "numeric",
	month: "long",
});

/** London local time, ticking each second. Fixed-width figures, so nothing shifts. */
export function LondonClock() {
	const seconds = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
	const now = seconds === null ? null : new Date(seconds * 1000);
	const [hh, mm, ss] = (now ? time.format(now) : "--:--:--").split(":");

	return (
		<div className="clock">
			<p className="clock__time">
				<time dateTime={now?.toISOString()}>
					{hh}
					<span className="clock__sep">:</span>
					{mm}
					<span className="clock__sep">:</span>
					<span className="clock__sec">{ss}</span>
				</time>
			</p>
			<p className="clock__day">{now ? day.format(now) : " "}</p>
		</div>
	);
}

/** The same London time on one line, for the footer strip. */
export function LondonTimeInline() {
	const seconds = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
	const now = seconds === null ? null : new Date(seconds * 1000);
	return (
		<time className="figure" dateTime={now?.toISOString()}>
			{now ? time.format(now) : "--:--:--"}
		</time>
	);
}
