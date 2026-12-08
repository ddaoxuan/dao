import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

describe("repo layout", () => {
	it("has no pnpm-workspace.yaml", () => {
		expect(
			existsSync(join(__dirname, "pnpm-workspace.yaml")),
			"Delete pnpm-workspace.yaml. Vercel reads it as a monorepo root and the deployment fails. See docs/decisions/package-manager.md.",
		).toBe(false);
	});

	it("has no plan comments", () => {
		const marker = new RegExp(
			`\\b(${["TO" + "DO", "FIX" + "ME", "X".repeat(3)].join("|")})\\b`,
		);
		const files = execFileSync(
			"git",
			["ls-files", "-z", "--cached", "--others", "--exclude-standard"],
			{ cwd: __dirname, encoding: "utf8" },
		)
			.split("\0")
			.filter(
				(path) =>
					path !== "" &&
					path !== "pnpm-lock.yaml" &&
					existsSync(join(__dirname, path)),
			);
		const found = files.flatMap((path) => {
			const text = readFileSync(join(__dirname, path), "utf8");
			if (text.includes("\0")) return [];
			return text
				.split("\n")
				.flatMap((line, index) =>
					marker.test(line) ? [`${path}:${index + 1}`] : [],
				);
		});

		expect(
			found,
			`Remove these plan comments and keep the plan outside the tracked tree: ${found.join(", ")}`,
		).toEqual([]);
	});
});
