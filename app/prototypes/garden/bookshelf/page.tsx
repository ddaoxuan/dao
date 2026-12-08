import type { Metadata } from "next";

import { type Book, books } from "../_content";
import { SampleNote } from "../_components/SampleNote";

export const metadata: Metadata = { title: "Bookshelf" };

const shelves: { status: Book["status"]; heading: string; note: string }[] = [
	{ status: "reading", heading: "On the nightstand", note: "reading now" },
	{ status: "revisiting", heading: "Coming back to", note: "worth a second read" },
	{ status: "read", heading: "Read", note: "finished, and still thinking about" },
];

export default function Bookshelf() {
	return (
		<div className="max-w-[38rem]">
			<p className="g-hand g-rust text-2xl">what I&apos;m reading, and what stuck</p>
			<h1 className="mt-1 text-[2.4rem] leading-tight font-medium">Bookshelf</h1>
			<p className="g-muted mt-4">Books that shaped how I build and how I work with teams, with a line or two on each.</p>
			{shelves.map((shelf) => (
				<section
					key={shelf.status}
					aria-labelledby={`shelf-${shelf.status}`}
					className="g-rule mt-12 border-t border-dashed pt-6"
				>
					<h2 id={`shelf-${shelf.status}`} className="text-[1.6rem] font-medium">
						{shelf.heading} <span className="g-hand g-green text-xl font-normal">{shelf.note}</span>
					</h2>
					<ul className="mt-6 space-y-8">
						{books
							.filter((b) => b.status === shelf.status)
							.map((book) => (
								<li key={book.title}>
									<h3 className="text-[1.3rem] leading-snug">
										<cite className="not-italic">{book.title}</cite>
									</h3>
									<p className="g-muted italic">by {book.author}</p>
									<div className="g-prose mt-2">
										{book.takeaway.map((line) => (
											<p key={line}>{line}</p>
										))}
									</div>
								</li>
							))}
					</ul>
				</section>
			))}
			<div className="mt-14">
				<SampleNote>Sample shelf: the books are real, the takeaways are placeholders for this prototype.</SampleNote>
			</div>
		</div>
	);
}
