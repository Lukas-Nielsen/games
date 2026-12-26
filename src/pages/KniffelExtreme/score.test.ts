import { describe, expect, it } from "vite-plus/test";

import { areAllScoreValuesSet, calculateBottomScores, calculateTopScores, ScoreDefault } from "./score";

describe("Kniffel Extreme score calculations", () => {
	it("adds the upper section bonus at 73 points", () => {
		const result = calculateTopScores({ ...ScoreDefault.top, one: 3, two: 6, three: 9, four: 12, five: 15, six: 28 });

		expect(result).toMatchObject({ total: 73, bonus: 45, totalWithBonus: 118 });
	});

	it("does not add the upper section bonus below 73 points", () => {
		const result = calculateTopScores({ ...ScoreDefault.top, one: 3, two: 6, three: 9, four: 12, five: 15, six: 27 });

		expect(result).toMatchObject({ total: 72, bonus: 0, totalWithBonus: 72 });
	});

	it("sums all lower section categories and treats unset values as zero", () => {
		const result = calculateBottomScores({ ...ScoreDefault.bottom, threeOfAKind: 18, twoPairs: 22, highway: 40, superChance: 60 });

		expect(result.total).toBe(140);
	});

	it("requires every upper and lower category to be filled", () => {
		expect(areAllScoreValuesSet(ScoreDefault)).toBe(false);
		expect(
			areAllScoreValuesSet({
				...ScoreDefault,
				top: { ...ScoreDefault.top, one: 0, two: 0, three: 0, four: 0, five: 0, six: 0 },
				bottom: {
					...ScoreDefault.bottom,
					threeOfAKind: 0,
					fourOfAKind: 0,
					twoPairs: 0,
					threePairs: 0,
					twoTriplets: 0,
					fullHouse: 0,
					bigFullHouse: 0,
					smallStreet: 0,
					bigStreet: 0,
					highway: 0,
					yahtzee: 0,
					yahtzeeExtreme: 0,
					tenOrLess: 0,
					thirtythreeOrMore: 0,
					chance: 0,
					superChance: 0,
				},
			}),
		).toBe(true);
	});
});
