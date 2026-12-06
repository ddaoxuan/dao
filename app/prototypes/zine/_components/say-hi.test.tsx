import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SayHi } from "./say-hi";

const entries = [
	{ name: "Maja", message: "Love the stickers.", date: "2 Dec 2026" },
	{ name: "Tom", message: "Ship it.", date: "27 Nov 2026" },
];

function fill(name: string, message: string) {
	fireEvent.change(screen.getByLabelText("Your name"), { target: { value: name } });
	fireEvent.change(screen.getByLabelText("Message"), { target: { value: message } });
}

describe("SayHi guestbook", () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it("labels both fields and shows the sample entries", () => {
		render(<SayHi entries={entries} />);

		expect(screen.getByLabelText("Your name")).toBeRequired();
		expect(screen.getByLabelText("Message")).toBeRequired();
		expect(screen.getByText(/Love the stickers/)).toBeInTheDocument();
		expect(screen.getByText(/Tom · 27 Nov 2026/)).toBeInTheDocument();
	});

	it("thanks the visitor by name and clears the form, without a network call", () => {
		const fetchSpy = vi.spyOn(globalThis, "fetch");
		render(<SayHi entries={entries} />);

		fill("  Ada  ", "Hello from the prototype");
		fireEvent.click(screen.getByRole("button", { name: "Sign it" }));

		expect(screen.getByRole("status")).toHaveTextContent(/^Thanks, Ada!/);
		expect(screen.getByLabelText("Your name")).toHaveValue("");
		expect(screen.getByLabelText("Message")).toHaveValue("");
		expect(fetchSpy).not.toHaveBeenCalled();
	});

	it("ignores a submit whose fields are only whitespace", () => {
		render(<SayHi entries={entries} />);

		fill("   ", "   ");
		fireEvent.submit(screen.getByRole("button", { name: "Sign it" }).closest("form")!);

		expect(screen.getByRole("status")).toHaveTextContent("");
		expect(within(screen.getByRole("status")).queryByText(/Thanks/)).toBeNull();
	});
});
