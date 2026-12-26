import { ScoreBase } from "../../components/GameProvider";

export interface Score extends ScoreBase {
	rounds: number[];
}

export const TARGET_SCORE = 200;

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
