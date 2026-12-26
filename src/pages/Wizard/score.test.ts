import { describe, expect, it } from "vite-plus/test";

import {
	calculateRoundPoints,
	calculateTotalPoints,
	getCurrentRoundIndex,
	getMaxRounds,
	getUndoRoundIndex,
	isBiddingPhase,
	isCompleteRound,
	isValidWizardScore,
	Score,
} from "./score";

const score = (rounds: Score["rounds"]): Score => ({ rounds, total: 0, finished: false });

describe("Wizard score calculations", () => {
	it("calculates deck rounds from player count", () => {
		expect(getMaxRounds(3)).toBe(20);
		expect(getMaxRounds(6)).toBe(10);
		expect(getMaxRounds(0)).toBe(0);
	});

	it("recognizes only rounds with both a bid and a result as complete", () => {
		expect(isCompleteRound({ bid: 0, tricksWon: 0 })).toBe(true);
		expect(isCompleteRound({ bid: 1, tricksWon: null })).toBe(false);
		expect(isCompleteRound(undefined)).toBe(false);
	});

	it("uses the least-completed player's round as the current round", () => {
		expect(
			getCurrentRoundIndex([
				score([{ bid: 1, tricksWon: 1 }]),
				score([
					{ bid: 0, tricksWon: 0 },
					{ bid: null, tricksWon: null },
				]),
			]),
		).toBe(1);
		expect(getCurrentRoundIndex([])).toBe(0);
	});

	it("stays in bidding phase until every player has entered a bid", () => {
		expect(isBiddingPhase([score([{ bid: 1, tricksWon: null }]), score([])], 0)).toBe(true);
		expect(isBiddingPhase([score([{ bid: 1, tricksWon: null }]), score([{ bid: 0, tricksWon: null }])], 0)).toBe(false);
	});

	it("awards a match bonus or deducts ten points per trick of difference", () => {
		expect(calculateRoundPoints({ bid: 2, tricksWon: 2 })).toBe(40);
		expect(calculateRoundPoints({ bid: 1, tricksWon: 3 })).toBe(-20);
		expect(calculateRoundPoints({ bid: null, tricksWon: 2 })).toBe(0);
	});

	it("totals completed and incomplete rounds safely", () => {
		expect(
			calculateTotalPoints([
				{ bid: 0, tricksWon: 0 },
				{ bid: 2, tricksWon: 1 },
				{ bid: null, tricksWon: null },
			]),
		).toBe(10);
		expect(calculateTotalPoints(undefined)).toBe(0);
	});

	it("accepts a structurally valid partial Wizard score", () => {
		expect(isValidWizardScore(score([{ bid: 1, tricksWon: null }]), 3)).toBe(true);
	});

	it("rejects invalid trick counts and inconsistent totals", () => {
		expect(isValidWizardScore(score([{ bid: 4, tricksWon: null }]), 3)).toBe(false);
		expect(isValidWizardScore({ ...score([{ bid: 1, tricksWon: 1 }]), total: 0 }, 3)).toBe(false);
	});

	it("rejects saved scores outside the supported player range", () => {
		expect(isValidWizardScore(score([]), 1)).toBe(false);
		expect(isValidWizardScore(score([]), 7)).toBe(false);
	});

	it("selects the in-progress round for undo and does not offer undo for an empty game", () => {
		expect(getUndoRoundIndex([score([]), score([])], 20)).toBeNull();
		expect(getUndoRoundIndex([score([{ bid: 2, tricksWon: null }]), score([])], 20)).toBe(0);
	});

	it("selects the latest completed round for undo when no round is in progress", () => {
		const completeRound = { bid: 1, tricksWon: 1 };
		expect(getUndoRoundIndex([score([completeRound]), score([completeRound])], 20)).toBe(0);
		expect(getUndoRoundIndex([score([completeRound, completeRound]), score([completeRound, completeRound])], 2)).toBe(1);
	});
});
