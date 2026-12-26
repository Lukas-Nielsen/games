import { describe, expect, it } from "vite-plus/test";

import { parseArgs } from "./deploy";

describe("deployment CLI arguments", () => {
	it("uses conservative defaults", () => {
		expect(parseArgs()).toMatchObject({ source: "build", branch: "build", dryRun: false, force: false, help: false });
	});

	it("parses values containing spaces and safety flags", () => {
		expect(parseArgs(["--source", "release output", "--branch=gh-pages", "--message", "Publish site", "--dry-run", "--force"])).toMatchObject({
			source: "release output",
			branch: "gh-pages",
			message: "Publish site",
			dryRun: true,
			force: true,
		});
	});

	it("rejects unknown options", () => {
		expect(() => parseArgs(["--delete-everything"])).toThrow("Unknown option");
	});

	it("rejects value options without a value", () => {
		expect(() => parseArgs(["--branch"])).toThrow("requires a value");
	});
});
