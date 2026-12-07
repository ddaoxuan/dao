/** The public address is not chosen yet. The mailto fallback and the copy button read this one constant. */
export const EMAIL_TODO = "hello@example.com";

export type EmailMessage = { name: string; email: string; message: string };

export function composeMailto({ name, email, message }: EmailMessage, to = EMAIL_TODO): string {
	const subject = `Hello from ${name.trim()}`;
	const body = `${message.trim()}\n\n${name.trim()}\n${email.trim()}`;
	return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
