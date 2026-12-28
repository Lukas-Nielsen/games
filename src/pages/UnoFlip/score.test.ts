import { describe, expect, it } from "vite-plus/test";

import { calculateTotalPoints, isFinished, TARGET_SCORE } from "./score";

describe("UNO Flip score calculations", () => {
	it("sums manually entered round points", () => {
		expect(calculateTotalPoints([12, 30, 40])).toBe(82);
	});

	it("returns zero for an empty scorecard", () => {
		expect(calculateTotalPoints([])).toBe(0);
	});

	it("finishes at 500 points", () => {
		expect(isFinished(499)).toBe(false);
		expect(isFinished(TARGET_SCORE)).toBe(true);
	});
});
