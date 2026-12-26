import { act, cleanup, renderHook } from "@testing-library/react";
import { PropsWithChildren } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vite-plus/test";

import { GameProvider, ScoreBase, useGame } from ".";

interface TestScore extends ScoreBase {
	turns: number;
}

const initialScore: TestScore = { total: 0, finished: false, turns: 0 };
const createWrapper = () => {
	const Wrapper = ({ children }: PropsWithChildren) => <GameProvider<TestScore> initialValue={initialScore}>{children}</GameProvider>;
	return Wrapper;
};

const addTestPlayer = (id: string, name: string) => ({ id, name, score: { ...initialScore } });

beforeEach(() => {
	localStorage.clear();
});

afterEach(() => {
	cleanup();
	localStorage.clear();
});

describe("GameProvider", () => {
	it("starts with an empty game", () => {
		const { result } = renderHook(() => useGame<TestScore>(), { wrapper: createWrapper() });

		expect(result.current.players).toEqual([]);
		expect(result.current.currentPlayerId).toBeNull();
	});

	it("assigns the first added player as the active and starting player", () => {
		const { result } = renderHook(() => useGame<TestScore>(), { wrapper: createWrapper() });

		act(() => result.current.addPlayer(addTestPlayer("p1", "Alex")));

		expect(result.current.currentPlayerId).toBe("p1");
		expect(result.current.startingPlayerId).toBe("p1");
		expect(result.current.players[0]).toMatchObject({ order: 0, originalOrder: 0 });
	});

	it("advances players and counts a round after the last active player", () => {
		const { result } = renderHook(() => useGame<TestScore>(), { wrapper: createWrapper() });

		act(() => {
			result.current.newGame("all");
			result.current.addPlayer(addTestPlayer("p1", "Alex"));
			result.current.addPlayer(addTestPlayer("p2", "Riley"));
		});

		act(() => result.current.nextPlayer());
		expect(result.current.currentPlayerId).toBe("p2");
		expect(result.current.roundsPlayed).toBe(0);

		act(() => result.current.nextPlayer());
		expect(result.current.currentPlayerId).toBe("p1");
		expect(result.current.roundsPlayed).toBe(1);
	});

	it("rotates the starting player after the configured number of rounds", () => {
		const { result } = renderHook(() => useGame<TestScore>(), { wrapper: createWrapper() });

		act(() => {
			result.current.newGame("all", 1);
			result.current.addPlayer(addTestPlayer("p1", "Alex"));
			result.current.addPlayer(addTestPlayer("p2", "Riley"));
			result.current.nextPlayer();
			result.current.nextPlayer();
		});

		expect(result.current.currentPlayerId).toBe("p2");
		expect(result.current.roundsPlayed).toBe(1);
		expect(result.current.roundsSinceRotation).toBe(0);
		expect(result.current.players.find((player) => player.id === "p2")?.order).toBe(0);
	});

	it("resets the active game to its default state", () => {
		const { result } = renderHook(() => useGame<TestScore>(), { wrapper: createWrapper() });

		act(() => {
			result.current.newGame("all");
			result.current.addPlayer(addTestPlayer("p1", "Alex"));
			result.current.reset();
		});

		expect(result.current.players).toEqual([]);
		expect(result.current.id).toBeNull();
	});

	it("persists and restores the active game from local storage", () => {
		const first = renderHook(() => useGame<TestScore>(), { wrapper: createWrapper() });
		act(() => {
			first.result.current.newGame("all");
			first.result.current.updateGame({ name: "test-game" });
			first.result.current.addPlayer(addTestPlayer("p1", "Alex"));
		});
		const savedId = first.result.current.id;
		first.unmount();

		const restored = renderHook(() => useGame<TestScore>(), { wrapper: createWrapper() });

		expect(restored.result.current.id).toBe(savedId);
		expect(restored.result.current.name).toBe("test-game");
		expect(restored.result.current.currentPlayerId).toBe("p1");
		expect(restored.result.current.players[0]?.name).toBe("Alex");
		expect(JSON.parse(localStorage.getItem("current-game") ?? "null")).toMatchObject({ __schemaVersion: 1 });
	});

	it("migrates an unversioned game and fills newly required fields", () => {
		localStorage.setItem(
			"current-game",
			JSON.stringify({
				id: "legacy-game",
				name: "wizard",
				players: [{ id: "p1", name: "Alex", score: { ...initialScore }, order: 0 }],
				currentPlayerId: "p1",
				startingPlayerId: "p1",
				finished: false,
				shouldBeFinished: "all",
				rotateStartPlayerAfterRounds: null,
				roundsPlayed: 3,
			}),
		);
		const { result } = renderHook(() => useGame<TestScore>(), { wrapper: createWrapper() });

		expect(result.current.id).toBe("legacy-game");
		expect(result.current.roundsPlayed).toBe(3);
		expect(result.current.roundsSinceRotation).toBe(3);
		expect(result.current.players[0]?.originalOrder).toBe(0);
	});

	it("falls back to an empty game for an unsupported schema version", () => {
		localStorage.setItem("current-game", JSON.stringify({ __schemaVersion: 999, data: { id: "future-game" } }));
		const { result } = renderHook(() => useGame<TestScore>(), { wrapper: createWrapper() });

		expect(result.current.id).toBeNull();
		expect(result.current.players).toEqual([]);
	});
});
