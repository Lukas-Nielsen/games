import { modals } from "@mantine/modals";

import type { modals as registeredModals } from "../../modals";

import { ScoreBase, useGame } from ".";

interface StartNewGameOptions {
	gameName: string;
	modalName: keyof typeof registeredModals;
	rotateStartPlayerAfterRounds?: number | null;
	shouldBeFinished?: "all" | "one";
}

export const useStartNewGame = ({ gameName, modalName, rotateStartPlayerAfterRounds = null, shouldBeFinished = "all" }: StartNewGameOptions) => {
	const { newGame, updateGame } = useGame<ScoreBase>();

	return () => {
		newGame(shouldBeFinished, rotateStartPlayerAfterRounds);
		updateGame({ name: gameName });
		modals.openContextModal({
			modal: modalName,
			innerProps: {},
			title: "Spieler hinzufügen",
		});
	};
};
