import { describe, expect, it } from "vite-plus/test";

import { calculateTotalPoints, getHighestScoringPlayers, getRoundTurnOrder, isFinished, isValidRoundPoints, TARGET_SCORE } from "./score";

describe("77 score calculations", () => {
	it("adds round points including the -7 penalty", () => {
		expect(calculateTotalPoints([12, 0, -7, 20])).toBe(25);
	});

	it("returns zero for an empty scorecard", () => {
		expect(calculateTotalPoints([])).toBe(0);
	});

	it("ends when a score reaches 77", () => {
		expect(isFinished(TARGET_SCORE - 1)).toBe(false);
		expect(isFinished(TARGET_SCORE)).toBe(true);
		expect(isFinished(TARGET_SCORE + 1)).toBe(true);
	});

	it("returns all players tied for the highest total score", () => {
		const scores = [
			{ id: "third", name: "Third", order: 2, total: 45 },
			{ id: "second", name: "Second", order: 1, total: 52 },
			{ id: "first", name: "First", order: 0, total: 52 },
		];

		expect(getHighestScoringPlayers(scores).map((player) => player.id)).toEqual(["first", "second"]);
		expect(
			getHighestScoringPlayers([
				{ id: "first", name: "First", order: 0, total: 48 },
				{ id: "second", name: "Second", order: 1, total: 54 },
			]).map((player) => player.id),
		).toEqual(["second"]);
	});

	it("rotates the starting player without changing the order", () => {
		const players = [
			{ id: "third", order: 2 },
			{ id: "first", order: 0 },
			{ id: "second", order: 1 },
		];

		expect(getRoundTurnOrder(players, "second").map((player) => player.id)).toEqual(["second", "third", "first"]);
	});

	it("accepts zero or positive round points and the -7 penalty only", () => {
		expect(isValidRoundPoints(0)).toBe(true);
		expect(isValidRoundPoints(18)).toBe(true);
		expect(isValidRoundPoints(-7)).toBe(true);
		expect(isValidRoundPoints(-1)).toBe(false);
		expect(isValidRoundPoints(1.5)).toBe(false);
	});
});
