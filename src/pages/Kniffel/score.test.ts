import { describe, expect, it } from "vite-plus/test";

import { areAllScoreValuesSet, calculateBottomScores, calculateTopScores, ScoreDefault } from "./score";

describe("Kniffel score calculations", () => {
	it("adds the upper section bonus at 63 points", () => {
		const result = calculateTopScores({ ...ScoreDefault.top, one: 3, two: 6, three: 9, four: 12, five: 15, six: 18 });

		expect(result).toMatchObject({ total: 63, bonus: 35, totalWithBonus: 98 });
	});

	it("does not add the upper section bonus below 63 points", () => {
		const result = calculateTopScores({ ...ScoreDefault.top, one: 3, two: 6, three: 9, four: 12, five: 15, six: 17 });

		expect(result).toMatchObject({ total: 62, bonus: 0, totalWithBonus: 62 });
	});

	it("sums the lower section values while treating unset categories as zero", () => {
		const result = calculateBottomScores({ ...ScoreDefault.bottom, threeOfAKind: 18, fullHouse: 25, chance: 22 });

		expect(result.total).toBe(65);
	});

	it("reports whether every category has been scored", () => {
		const completed = {
			top: { ...ScoreDefault.top, one: 0, two: 0, three: 0, four: 0, five: 0, six: 0 },
			bottom: {
				...ScoreDefault.bottom,
				threeOfAKind: 0,
				fourOfAKind: 0,
				smallStreet: 0,
				bigStreet: 0,
				fullHouse: 0,
				yahtzee: 0,
				chance: 0,
			},
			total: 0,
			finished: false,
		};

		expect(areAllScoreValuesSet(completed)).toBe(true);
		expect(areAllScoreValuesSet(ScoreDefault)).toBe(false);
	});
});
