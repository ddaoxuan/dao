"use client";

import { type FormEvent, useState } from "react";

import { cn } from "@/lib/utils";

import type { GuestbookEntry } from "../_data/guestbook";
import { button, card, colors, display, PlaceholderNote, Sticker, type ZineColor } from "./ui";

const noteColors: ZineColor[] = ["pink", "green", "lilac"];
const noteTilts = ["-rotate-1", "rotate-1", "-rotate-[0.5deg]"];

const field =
	"w-full border-4 border-black bg-white px-3 py-2 text-base font-semibold shadow-[4px_4px_0_0_#000] placeholder:text-neutral-500";

// The guestbook is UI only: submitting never leaves the browser.
export function SayHi({ entries }: { entries: GuestbookEntry[] }) {
	const [name, setName] = useState("");
	const [message, setMessage] = useState("");
	const [signedBy, setSignedBy] = useState<string | null>(null);

	function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const trimmedName = name.trim();
		if (!trimmedName || !message.trim()) return;

		setSignedBy(trimmedName);
		setName("");
		setMessage("");
	}

	return (
		<div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
			<form onSubmit={handleSubmit} className={cn(card, colors.yellow, "flex flex-col gap-5 p-5 sm:p-7")}>
				<h3 className={`${display} text-3xl`}>Sign the guestbook</h3>
				<PlaceholderNote>Prototype: nothing is sent anywhere.</PlaceholderNote>
				<div className="flex flex-col gap-2">
					<label htmlFor="zine-guest-name" className="font-black uppercase">
						Your name
					</label>
					<input
						id="zine-guest-name"
						name="name"
						required
						autoComplete="name"
						value={name}
						onChange={(event) => setName(event.target.value)}
						className={field}
					/>
				</div>
				<div className="flex flex-col gap-2">
					<label htmlFor="zine-guest-message" className="font-black uppercase">
						Message
					</label>
					<textarea
						id="zine-guest-message"
						name="message"
						required
						rows={4}
						value={message}
						onChange={(event) => setMessage(event.target.value)}
						className={field}
					/>
				</div>
				<button type="submit" className={`${button} ${colors.blue} self-start`}>
					Sign it
				</button>
				<p role="status" className="min-h-6 font-black">
					{signedBy ? `Thanks, ${signedBy}! Your note is pinned to the fridge (in this tab only).` : ""}
				</p>
			</form>

			<div>
				<div className="mb-5 flex flex-wrap items-center gap-3">
					<h3 className={`${display} text-3xl`}>The fridge door</h3>
					<Sticker color="white" tilt="3">
						Sample entries
					</Sticker>
				</div>
				<ul className="flex flex-col gap-6">
					{entries.map((entry, index) => (
						<li
							key={`${entry.name}-${entry.date}`}
							className={cn(
								card,
								colors[noteColors[index % noteColors.length]],
								noteTilts[index % noteTilts.length],
								"p-4",
							)}
						>
							<p className="text-lg font-bold">“{entry.message}”</p>
							<p className="mt-3 text-sm font-black uppercase">
								{entry.name} · {entry.date}
							</p>
						</li>
					))}
				</ul>
			</div>
		</div>
	);
}
