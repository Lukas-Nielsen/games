import { describe, expect, it } from "vite-plus/test";

import { calculateTotalPoints, ScoreDefault, TOTAL_ROUNDS } from "./score";

describe("Uno Zero score calculations", () => {
	it("sums round points", () => {
		expect(calculateTotalPoints([12, 0, 8, 3])).toBe(23);
	});

	it("returns zero for an empty scorecard", () => {
		expect(calculateTotalPoints(ScoreDefault.rounds)).toBe(0);
	});

	it("defines nine rounds per game", () => {
		expect(TOTAL_ROUNDS).toBe(9);
	});
});
