import { act, cleanup, renderHook } from "@testing-library/react";
import { PropsWithChildren } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vite-plus/test";

import { PlayerProvider, usePlayer } from ".";

const wrapper = ({ children }: PropsWithChildren) => <PlayerProvider>{children}</PlayerProvider>;

beforeEach(() => {
	localStorage.clear();
});

afterEach(() => {
	cleanup();
	localStorage.clear();
});

describe("PlayerProvider storage", () => {
	it("migrates an unversioned player list", () => {
		localStorage.setItem("players", JSON.stringify({ players: [{ id: "p1", name: "Alex" }] }));
		const { result } = renderHook(() => usePlayer(), { wrapper });

		expect(result.current.players).toEqual([{ id: "p1", name: "Alex" }]);
	});

	it("writes player lists using the current storage version", () => {
		const { result } = renderHook(() => usePlayer(), { wrapper });
		act(() => {
			result.current.addPlayer("Alex");
		});

		expect(JSON.parse(localStorage.getItem("players") ?? "null")).toMatchObject({
			__schemaVersion: 1,
			data: { players: [{ name: "Alex" }] },
		});
	});

	it("stores trimmed player names", () => {
		const { result } = renderHook(() => usePlayer(), { wrapper });
		act(() => {
			result.current.addPlayer("  Alex  ");
		});

		expect(result.current.players[0]?.name).toBe("Alex");
	});

	it("rejects empty player names", () => {
		const { result } = renderHook(() => usePlayer(), { wrapper });
		let added = true;
		act(() => {
			added = result.current.addPlayer("  ");
		});

		expect(added).toBe(false);
		expect(result.current.players).toEqual([]);
	});

	it("rejects duplicate names regardless of case or surrounding spaces", () => {
		const { result } = renderHook(() => usePlayer(), { wrapper });
		act(() => {
			result.current.addPlayer("Alex");
		});
		let added = true;
		act(() => {
			added = result.current.addPlayer(" alex ");
		});

		expect(added).toBe(false);
		expect(result.current.players).toHaveLength(1);
	});

	it("falls back to an empty list when stored players are invalid", () => {
		localStorage.setItem(
			"players",
			JSON.stringify({
				__schemaVersion: 1,
				data: {
					players: [
						{ id: "duplicate", name: "Alex" },
						{ id: "duplicate", name: "Riley" },
					],
				},
			}),
		);
		const { result } = renderHook(() => usePlayer(), { wrapper });

		expect(result.current.players).toEqual([]);
	});
});
