"use server";

import { type ContactResult, sendContact } from "./contact";

export async function sendContactAction(form: FormData): Promise<ContactResult> {
	return sendContact(form, {
		RESEND_API_KEY: process.env.RESEND_API_KEY,
		CONTACT_TO_EMAIL: process.env.CONTACT_TO_EMAIL,
		CONTACT_FROM_EMAIL: process.env.CONTACT_FROM_EMAIL,
	});
}
