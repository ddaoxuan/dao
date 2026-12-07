import { describe, expect, it, vi } from "vitest";

import { MIN_FILL_MS, isJunk, sendContact, validateContact } from "./contact";

const NOW = 1_700_000_000_000;

function form(fields: Record<string, string>) {
	const data = new FormData();
	const defaults = {
		name: "Ada Lovelace",
		email: "ada@example.com",
		message: "I read your post on software factories.",
		company: "",
		startedAt: String(NOW - MIN_FILL_MS - 1000),
	};
	for (const [key, value] of Object.entries({ ...defaults, ...fields })) data.set(key, value);
	return data;
}

const ENV = { RESEND_API_KEY: "re_test", CONTACT_TO_EMAIL: "to@example.com", CONTACT_FROM_EMAIL: "site@example.com" };

describe("validateContact", () => {
	it("accepts a normal message", () => {
		const result = validateContact(form({}), NOW);
		expect(result.ok).toBe(true);
	});

	it("reports each missing or malformed field", () => {
		const result = validateContact(form({ name: "", email: "nope", message: "hi" }), NOW);
		expect(result).toEqual({
			ok: false,
			result: {
				status: "invalid",
				errors: {
					name: "Enter your name.",
					email: "Enter an email address like name@example.com.",
					message: "Write a few words, at least a sentence.",
				},
			},
		});
	});

	it("enforces length limits", () => {
		const result = validateContact(form({ name: "a".repeat(101), message: "x ".repeat(2600) }), NOW);
		expect(result.ok).toBe(false);
		if (!result.ok && result.result.status === "invalid") {
			expect(Object.keys(result.result.errors).sort()).toEqual(["message", "name"]);
		}
	});

	it("rejects a filled honeypot and a form sent too fast", () => {
		expect(validateContact(form({ company: "Spam Ltd" }), NOW)).toEqual({ ok: false, result: { status: "rejected" } });
		expect(validateContact(form({ startedAt: String(NOW - 500) }), NOW)).toEqual({
			ok: false,
			result: { status: "rejected" },
		});
		expect(validateContact(form({ startedAt: "" }), NOW)).toEqual({ ok: false, result: { status: "rejected" } });
	});

	it("rejects obvious junk", () => {
		expect(isJunk({ name: "Ada", email: "a@b.co", message: "http://a http://b http://c http://d" })).toBe(true);
		expect(isJunk({ name: "http://spam.example", email: "a@b.co", message: "hello there friend" })).toBe(true);
		expect(isJunk({ name: "Ada", email: "a@b.co", message: "Thanks for the post on ISR." })).toBe(false);
	});
});

describe("sendContact", () => {
	it("returns not-configured without env vars and never calls the API", async () => {
		const fetchImpl = vi.fn();
		const result = await sendContact(form({}), {}, fetchImpl as unknown as typeof fetch, NOW);
		expect(result).toEqual({ status: "not-configured" });
		expect(fetchImpl).not.toHaveBeenCalled();
	});

	it("posts to Resend with reply_to set to the visitor", async () => {
		const fetchImpl = vi.fn(async () => new Response("{}", { status: 200 }));
		const result = await sendContact(form({}), ENV, fetchImpl as unknown as typeof fetch, NOW);
		expect(result).toEqual({ status: "sent" });
		const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
		expect(url).toBe("https://api.resend.com/emails");
		expect((init.headers as Record<string, string>).Authorization).toBe("Bearer re_test");
		const body = JSON.parse(String(init.body));
		expect(body).toMatchObject({ from: "site@example.com", to: ["to@example.com"], reply_to: "ada@example.com" });
	});

	it("reports an API failure without throwing", async () => {
		const fetchImpl = vi.fn(async () => new Response("{}", { status: 500 }));
		const result = await sendContact(form({}), ENV, fetchImpl as unknown as typeof fetch, NOW);
		expect(result.status).toBe("error");
	});

	it("does not call the API for invalid input", async () => {
		const fetchImpl = vi.fn();
		await sendContact(form({ email: "" }), ENV, fetchImpl as unknown as typeof fetch, NOW);
		expect(fetchImpl).not.toHaveBeenCalled();
	});
});
