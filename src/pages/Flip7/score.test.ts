import { describe, expect, it } from "vite-plus/test";

import { calculateTotalPoints, isFinished, TARGET_SCORE } from "./score";

describe("Flip 7 score calculations", () => {
	it("sums manually entered round points", () => {
		expect(calculateTotalPoints([12, 30, -5, 40])).toBe(77);
	});

	it("returns zero for an empty scorecard", () => {
		expect(calculateTotalPoints([])).toBe(0);
	});

	it("finishes at 200 points", () => {
		expect(isFinished(199)).toBe(false);
		expect(isFinished(TARGET_SCORE)).toBe(true);
	});
});
