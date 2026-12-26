import { ScoreBase } from "../../components/GameProvider";

export interface Score extends ScoreBase {
	rounds: ScoreRound[];
}

export interface ScoreRound {
	bid: number | null;
	tricksWon: number | null;
}

export const getMaxRounds = (playerCount: number): number => (playerCount > 0 ? Math.floor(60 / playerCount) : 0);

export const isCompleteRound = (round: ScoreRound | null | undefined): boolean =>
	typeof round?.bid === "number" && typeof round.tricksWon === "number";

export const getCurrentRoundIndex = (scores: readonly Score[]): number =>
	scores.length === 0 ? 0 : Math.min(...scores.map((score) => (Array.isArray(score?.rounds) ? score.rounds : []).filter(isCompleteRound).length));

export const isBiddingPhase = (scores: readonly Score[], roundIndex: number): boolean =>
	scores.some((score) => {
		const round = Array.isArray(score?.rounds) ? score.rounds[roundIndex] : undefined;
		return round === null || round === undefined || typeof round.bid !== "number";
	});

export const calculateRoundPoints = (round: ScoreRound | null | undefined): number => {
	const bid = round?.bid;
	const tricksWon = round?.tricksWon;
	if (typeof bid !== "number" || typeof tricksWon !== "number") {
		return 0;
	}

	return bid === tricksWon ? 20 + tricksWon * 10 : -Math.abs(tricksWon - bid) * 10;
};

export const ScoreDefault: Score = {
	rounds: [],
	finished: false,
	total: 0,
};

export function calculateTotalPoints(rounds: ScoreRound[] | undefined): number {
	return (Array.isArray(rounds) ? rounds : []).reduce((total, round) => total + calculateRoundPoints(round), 0);
}

export const getUndoRoundIndex = (scores: readonly Score[], maxRounds: number): number | null => {
	if (scores.length === 0 || maxRounds <= 0) return null;

	const currentRound = getCurrentRoundIndex(scores);
	const hasCurrentRoundEntries = scores.some((score) => {
		const round = score.rounds[currentRound];
		return round && (round.bid !== null || round.tricksWon !== null);
	});

	if (currentRound < maxRounds && hasCurrentRoundEntries) return currentRound;

	const lastCompletedRound = Math.min(currentRound, maxRounds) - 1;
	return lastCompletedRound >= 0 ? lastCompletedRound : null;
};

export const isValidWizardScore = (value: unknown, playerCount: number): value is Score => {
	if (typeof value !== "object" || value === null || Array.isArray(value) || playerCount < 2 || playerCount > 6) return false;
	const score = value as Partial<Score>;
	const maxRounds = getMaxRounds(playerCount);
	if (!Array.isArray(score.rounds) || score.rounds.length > maxRounds || typeof score.total !== "number" || !Number.isFinite(score.total))
		return false;
	if (typeof score.finished !== "boolean") return false;

	for (const [index, round] of score.rounds.entries()) {
		if (typeof round !== "object" || round === null || Array.isArray(round)) return false;
		const { bid, tricksWon } = round;
		const handSize = index + 1;
		const validCount = (count: unknown): count is number | null =>
			count === null || (Number.isInteger(count) && Number(count) >= 0 && Number(count) <= handSize);
		if (!validCount(bid) || !validCount(tricksWon) || (bid === null && tricksWon !== null)) return false;
		if (!isCompleteRound(round) && score.rounds.slice(index + 1).some(isCompleteRound)) return false;
	}

	const completedRounds = score.rounds.filter(isCompleteRound).length;
	const shouldBeFinished = completedRounds >= maxRounds;
	return score.total === calculateTotalPoints(score.rounds) && score.finished === shouldBeFinished;
};
