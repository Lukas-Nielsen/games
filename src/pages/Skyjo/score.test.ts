import { describe, expect, it } from "vite-plus/test";

import { calculateTotalPoints, isFinished, ScoreDefault, TARGET_SCORE } from "./score";

describe("Skyjo score calculations", () => {
	it("sums round points", () => {
		expect(calculateTotalPoints([12, -2, 8, 3])).toBe(21);
	});

	it("returns zero for an empty scorecard", () => {
		expect(calculateTotalPoints(ScoreDefault.rounds)).toBe(0);
	});

	it("ends at 100 points", () => {
		expect(isFinished(99)).toBe(false);
		expect(isFinished(100)).toBe(true);
		expect(isFinished(125)).toBe(true);
		expect(TARGET_SCORE).toBe(100);
	});
});
