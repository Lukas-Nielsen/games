import { ScoreBase } from "../../components/GameProvider";

export interface Score extends ScoreBase {
	rounds: number[];
}

export const TARGET_SCORE = 77;
export const PENALTY_POINTS = -7;

export const ScoreDefault: Score = {
	rounds: [],
	total: 0,
	finished: false,
};

export function calculateTotalPoints(rounds: number[]): number {
	return rounds.reduce((total, points) => total + points, 0);
}

export function isFinished(total: number): boolean {
	return total >= TARGET_SCORE;
}

export function isValidRoundPoints(points: number): boolean {
	return Number.isInteger(points) && (points >= 0 || points === PENALTY_POINTS);
}

export interface PlayerTotalScore {
	id: string;
	name: string;
	order: number;
	total: number;
}

export interface RoundParticipant {
	id: string;
	order: number;
}

export function getRoundTurnOrder<T extends RoundParticipant>(players: T[], startingPlayerId: string | null): T[] {
	const orderedPlayers = [...players].sort((a, b) => a.order - b.order);
	const foundStartIndex = orderedPlayers.findIndex((player) => player.id === startingPlayerId);
	const startIndex = foundStartIndex < 0 ? 0 : foundStartIndex;
	return [...orderedPlayers.slice(startIndex), ...orderedPlayers.slice(0, startIndex)];
}

export function getHighestScoringPlayers(scores: PlayerTotalScore[]): PlayerTotalScore[] {
	const orderedScores = [...scores].sort((a, b) => a.order - b.order);
	const highestTotal = Math.max(...orderedScores.map((player) => player.total));
	if (orderedScores.length === 0) return [];
	return orderedScores.filter((player) => player.total === highestTotal);
}
