import type { EmailMessage } from "./email";

export const LIMITS = { name: 100, email: 254, message: 5000, minMessage: 10 } as const;
/** A person needs a few seconds to fill three fields; a bot posting the form does not. */
export const MIN_FILL_MS = 3000;

export type ContactField = keyof EmailMessage;
export type ContactResult =
	| { status: "sent" }
	| { status: "not-configured" }
	| { status: "invalid"; errors: Partial<Record<ContactField, string>> }
	| { status: "rejected" }
	| { status: "error"; message: string };

export type ContactEnv = {
	RESEND_API_KEY?: string;
	CONTACT_TO_EMAIL?: string;
	CONTACT_FROM_EMAIL?: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function text(form: FormData, key: string): string {
	const value = form.get(key);
	return typeof value === "string" ? value.trim() : "";
}

export function validateContact(
	form: FormData,
	now = Date.now(),
): { ok: true; message: EmailMessage } | { ok: false; result: ContactResult } {
	// Honeypot and timing: answer like a success would look to a bot, without sending.
	if (text(form, "company") !== "") return { ok: false, result: { status: "rejected" } };
	const startedAt = Number(text(form, "startedAt"));
	if (!Number.isFinite(startedAt) || startedAt <= 0 || now - startedAt < MIN_FILL_MS) {
		return { ok: false, result: { status: "rejected" } };
	}

	const message: EmailMessage = {
		name: text(form, "name"),
		email: text(form, "email"),
		message: text(form, "message"),
	};
	const errors: Partial<Record<ContactField, string>> = {};

	if (!message.name) errors.name = "Enter your name.";
	else if (message.name.length > LIMITS.name) errors.name = `Keep your name under ${LIMITS.name} characters.`;

	if (!message.email) errors.email = "Enter your email address.";
	else if (message.email.length > LIMITS.email || !EMAIL_RE.test(message.email))
		errors.email = "Enter an email address like name@example.com.";

	if (message.message.length < LIMITS.minMessage) errors.message = "Write a few words, at least a sentence.";
	else if (message.message.length > LIMITS.message)
		errors.message = `Keep the message under ${LIMITS.message} characters.`;

	if (Object.keys(errors).length > 0) return { ok: false, result: { status: "invalid", errors } };
	if (isJunk(message)) return { ok: false, result: { status: "rejected" } };
	return { ok: true, message };
}

export function isJunk({ name, message }: EmailMessage): boolean {
	const links = message.match(/https?:\/\/|www\./gi)?.length ?? 0;
	if (links > 3) return true;
	if (/https?:\/\/|<a\s|\[url=/i.test(name)) return true;
	if (/(.)\1{15,}/.test(message)) return true;
	return false;
}

export function contactConfig(env: ContactEnv) {
	const { RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL } = env;
	if (!RESEND_API_KEY || !CONTACT_TO_EMAIL || !CONTACT_FROM_EMAIL) return null;
	return { apiKey: RESEND_API_KEY, to: CONTACT_TO_EMAIL, from: CONTACT_FROM_EMAIL };
}

export async function sendContact(
	form: FormData,
	env: ContactEnv,
	fetchImpl: typeof fetch = fetch,
	now = Date.now(),
): Promise<ContactResult> {
	const checked = validateContact(form, now);
	if (!checked.ok) return checked.result;

	const config = contactConfig(env);
	if (!config) return { status: "not-configured" };

	const { name, email, message } = checked.message;
	try {
		const response = await fetchImpl("https://api.resend.com/emails", {
			method: "POST",
			headers: { Authorization: `Bearer ${config.apiKey}`, "Content-Type": "application/json" },
			body: JSON.stringify({
				from: config.from,
				to: [config.to],
				reply_to: email,
				subject: `Website message from ${name}`,
				text: `${message}\n\n${name} <${email}>`,
			}),
		});
		if (!response.ok) return { status: "error", message: "The message could not be sent. Try again in a minute." };
		return { status: "sent" };
	} catch {
		return { status: "error", message: "The message could not be sent. Check your connection and try again." };
	}
}
