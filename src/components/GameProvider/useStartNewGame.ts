import { modals } from "@mantine/modals";

import type { modals as registeredModals } from "../../modals";

import { ScoreBase, useGame } from ".";

interface StartNewGameOptions {
	gameName: string;
	modalName: keyof typeof registeredModals;
	rotateStartPlayerAfterRounds?: number | null;
}

export const useStartNewGame = ({ gameName, modalName, rotateStartPlayerAfterRounds = null }: StartNewGameOptions) => {
	const { newGame, updateGame } = useGame<ScoreBase>();

	return () => {
		newGame("all", rotateStartPlayerAfterRounds);
		updateGame({ name: gameName });
		modals.openContextModal({
			modal: modalName,
			innerProps: {},
			title: "Spieler hinzufügen",
		});
	};
};
