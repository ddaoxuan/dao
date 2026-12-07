"use client";

import { Button } from "@ui-sdk/react/button";
import {
	Dialog,
	DialogBackdrop,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogTitle,
	DialogTrigger,
} from "@ui-sdk/react/dialog";
import { Field, FieldError, FieldLabel } from "@ui-sdk/react/field";
import { Input } from "@ui-sdk/react/input";
import { Textarea } from "@ui-sdk/react/textarea";
import { toast } from "@ui-sdk/react/toast";
import { useRef, useState } from "react";

import { type ContactField, LIMITS } from "../_lib/contact";
import { sendContactAction } from "../_lib/contact-action";
import { EMAIL_TODO, composeMailto } from "../_lib/email";
import { POPUP_ROOT_ID } from "./popup-root";

type Phase =
	| { kind: "idle" }
	| { kind: "sending" }
	| { kind: "error"; message: string }
	| { kind: "fallback"; mailto: string };

/** Popups render at the shell root, so the section that holds the trigger can't restyle them. */
function popupRoot() {
	return typeof document === "undefined" ? null : document.getElementById(POPUP_ROOT_ID);
}

export async function copyAddress() {
	try {
		await navigator.clipboard.writeText(EMAIL_TODO);
		toast("Address copied", { description: EMAIL_TODO });
	} catch {
		toast.error("Could not copy", { description: `The address is ${EMAIL_TODO}` });
	}
}

export function EmailButton({ label = "Email me", className = "button" }: { label?: string; className?: string }) {
	const [open, setOpen] = useState(false);
	const [phase, setPhase] = useState<Phase>({ kind: "idle" });
	const [errors, setErrors] = useState<Partial<Record<ContactField, string>>>({});
	const startedAt = useRef(0);
	const formRef = useRef<HTMLFormElement>(null);

	async function send(form: HTMLFormElement) {
		const data = new FormData(form);
		data.set("startedAt", String(startedAt.current));
		setPhase({ kind: "sending" });
		setErrors({});
		const result = await sendContactAction(data).catch(() => null);
		if (!result) {
			setPhase({ kind: "error", message: "The message could not be sent. Check your connection and try again." });
			return;
		}
		switch (result.status) {
			case "sent":
				toast.success("Message delivered", { description: "I’ll reply by email." });
				form.reset();
				setPhase({ kind: "idle" });
				setOpen(false);
				return;
			case "not-configured":
				setPhase({
					kind: "fallback",
					mailto: composeMailto({
						name: String(data.get("name") ?? ""),
						email: String(data.get("email") ?? ""),
						message: String(data.get("message") ?? ""),
					}),
				});
				return;
			case "invalid":
				setErrors(result.errors);
				setPhase({ kind: "idle" });
				return;
			case "rejected":
				setPhase({ kind: "error", message: "That didn’t go through. Wait a few seconds and send it again." });
				return;
			case "error":
				setPhase({ kind: "error", message: result.message });
		}
	}

	const sending = phase.kind === "sending";

	return (
		<Dialog
			container={popupRoot()}
			open={open}
			onOpenChange={(next) => {
				setOpen(next);
				if (next) {
					startedAt.current = Date.now();
					setPhase({ kind: "idle" });
					setErrors({});
				}
			}}
		>
			<DialogTrigger className={className}>{label}</DialogTrigger>
			<DialogBackdrop className="email-backdrop" />
			<DialogContent className="email-dialog" initialFocus="#contact-name">
				<div className="email-dialog__head">
					<DialogTitle>Send me a message</DialogTitle>
					<DialogDescription>It goes straight to my inbox, and I reply from there.</DialogDescription>
				</div>

				{phase.kind === "fallback" ? (
					<div className="email-dialog__fallback" role="status">
						<p>
							Sending from the site isn’t switched on yet. Your message is ready in your mail app instead.
						</p>
						<div className="email-dialog__actions">
							<Button className="button" render={<a href={phase.mailto} />}>
								Open in your mail app
							</Button>
							<Button className="button button--quiet" onClick={copyAddress}>
								Copy address
							</Button>
							<Button className="textlink" onClick={() => setPhase({ kind: "idle" })}>
								Back to the form
							</Button>
						</div>
					</div>
				) : (
					<form ref={formRef} className="email-form" onSubmit={(event) => event.preventDefault()}>
						<fieldset disabled={sending} className="email-form__fields">
							<Field name="name" invalid={errors.name ? true : undefined}>
								<FieldLabel>Name</FieldLabel>
								<Input id="contact-name" required maxLength={LIMITS.name} autoComplete="name" />
								<FieldError match="valueMissing">Enter your name.</FieldError>
								{errors.name ? <FieldError match>{errors.name}</FieldError> : null}
							</Field>
							<Field name="email" invalid={errors.email ? true : undefined}>
								<FieldLabel>Email</FieldLabel>
								<Input type="email" required maxLength={LIMITS.email} autoComplete="email" inputMode="email" />
								<FieldError match="valueMissing">Enter your email address.</FieldError>
								<FieldError match="typeMismatch">Enter an email address like name@example.com.</FieldError>
								{errors.email ? <FieldError match>{errors.email}</FieldError> : null}
							</Field>
							<Field name="message" invalid={errors.message ? true : undefined}>
								<FieldLabel>Message</FieldLabel>
								<Textarea required minLength={LIMITS.minMessage} maxLength={LIMITS.message} rows={5} />
								<FieldError match="valueMissing">Write a message.</FieldError>
								<FieldError match="tooShort">Write a few words, at least a sentence.</FieldError>
								{errors.message ? <FieldError match>{errors.message}</FieldError> : null}
							</Field>
							<div className="email-form__trap" aria-hidden="true">
								<label>
									Company
									<input name="company" tabIndex={-1} autoComplete="off" />
								</label>
							</div>
						</fieldset>

						{phase.kind === "error" ? (
							<p className="email-form__error" role="alert">
								{phase.message}
							</p>
						) : null}

						<div className="email-dialog__actions">
							<Button
								type="submit"
								className="button"
								pendingAnnouncement="Sending your message"
								onClick={(event) => {
									const form = formRef.current;
									if (!form || !form.checkValidity()) return;
									event.preventDefault();
									return send(form);
								}}
							>
								{sending ? "Sending…" : "Send message"}
							</Button>
							<DialogClose className="button button--quiet">Cancel</DialogClose>
							<Button className="textlink" onClick={copyAddress}>
								Copy address
							</Button>
						</div>
					</form>
				)}
			</DialogContent>
		</Dialog>
	);
}
