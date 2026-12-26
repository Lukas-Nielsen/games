import { MantineProvider } from "@mantine/core";
import { useForm } from "@mantine/form";
import "@testing-library/jest-dom/vitest";
import { act, cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";

import { ChoosePlayers, ChoosePlayersValues } from ".";
import { ScoreBase } from "../GameProvider";
import { PlayerProvider } from "../PlayerProvider";

interface TestScore extends ScoreBase {
	rounds: number[];
}

const score: TestScore = { total: 0, finished: false, rounds: [] };
const availablePlayers = [
	{ id: "alex", name: "Alex" },
	{ id: "riley", name: "Riley" },
];
const selectedPlayers: ChoosePlayersValues<TestScore>["players"] = availablePlayers.map((player) => ({ ...player, score: { ...score } }));

const TestHarness = ({ selected = [] }: { selected?: ChoosePlayersValues<TestScore>["players"] }) => {
	const form = useForm<ChoosePlayersValues<TestScore>>({ initialValues: { players: selected } });
	return <ChoosePlayers defaultScore={score} form={form} />;
};

const renderChoosePlayers = (selected?: ChoosePlayersValues<TestScore>["players"]) =>
	render(
		<MantineProvider env="test">
			<PlayerProvider>
				<TestHarness selected={selected} />
			</PlayerProvider>
		</MantineProvider>,
	);

beforeEach(() => {
	localStorage.clear();
	localStorage.setItem("players", JSON.stringify({ players: availablePlayers }));
});

afterEach(() => {
	cleanup();
	localStorage.clear();
	vi.restoreAllMocks();
});

describe("player selection", () => {
	it("exposes selected and available players as named lists", () => {
		renderChoosePlayers(selectedPlayers);

		expect(screen.getByRole("list", { name: "Ausgewählte Spieler" })).toBeInTheDocument();
		expect(screen.getByRole("list", { name: "Verfügbare Spieler" })).toBeInTheDocument();
	});

	it("shows an error when a player name is empty", async () => {
		const user = userEvent.setup();
		renderChoosePlayers();
		await user.click(screen.getByRole("button", { name: "Anlegen" }));

		expect(await screen.findByText("Bitte gib einen Namen ein.")).toBeInTheDocument();
	});

	it("shows an error when a player name already exists", async () => {
		const user = userEvent.setup();
		renderChoosePlayers();
		await user.type(screen.getByRole("textbox", { name: "Neuen Spieler anlegen" }), "  alex ");
		await user.click(screen.getByRole("button", { name: "Anlegen" }));

		expect(await screen.findByText("Dieser Spielername ist bereits vorhanden.")).toBeInTheDocument();
	});

	it("reorders selected players with the keyboard", async () => {
		const user = userEvent.setup();
		renderChoosePlayers(selectedPlayers);
		const list = screen.getByRole("list", { name: "Ausgewählte Spieler" });
		const rectSpy = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
			if (this.getAttribute("role") === "listitem" && this.parentElement === list) {
				const items = Array.from(list.querySelectorAll<HTMLElement>("[role='listitem']"));
				const index = items.indexOf(this);
				return new DOMRect(0, index * 80, 320, 64);
			}
			return new DOMRect();
		});

		const handle = screen.getByRole("button", { name: "Reihenfolge von Alex ändern" });
		handle.focus();
		await user.keyboard("{Enter}");
		await act(async () => {});
		await user.keyboard("{ArrowDown}");
		await act(async () => {});
		await user.keyboard("{Enter}");

		const labels = within(list)
			.getAllByRole("listitem")
			.map((item) => within(item).getByText(/Alex|Riley/).textContent);
		expect(labels).toEqual(["Riley", "Alex"]);
		rectSpy.mockRestore();
	});
});
