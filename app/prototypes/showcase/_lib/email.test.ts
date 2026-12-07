import { describe, expect, it } from "vitest";

import { EMAIL_TODO, composeMailto } from "./email";

describe("composeMailto", () => {
	it("prefills subject and body from the fields", () => {
		const url = composeMailto({ name: "Ada", email: "ada@example.com", message: "Hi & bye" });
		expect(url.startsWith(`mailto:${EMAIL_TODO}?`)).toBe(true);
		const params = new URLSearchParams(url.split("?")[1]);
		expect(params.get("subject")).toBe("Hello from Ada");
		expect(params.get("body")).toBe("Hi & bye\n\nAda\nada@example.com");
	});
});
