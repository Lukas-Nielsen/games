import { Button, Center, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import { modals } from "@mantine/modals";

import { useGame } from "../../components/GameProvider";
import { Leaderboard } from "../../components/Leaderboard";
import { Score } from "./score";
import { ScoreCard } from "./ScoreCard";

export const UnoZero = () => {
	const { newGame, currentPlayerId, finished, roundsPlayed, updateGame } = useGame<Score>();

	const handleNewGame = () => {
		modals.openConfirmModal({
			title: "neues Spiel starten?",
			children: "damit wird das aktuelle Spiel beendet",
			onConfirm: handleNewGameConfirm,
			labels: {
				confirm: "Spiel starten",
				cancel: "abbrechen",
			},
		});
	};

	const handleNewGameConfirm = () => {
		newGame("all");
		updateGame({ name: "uno-zero" });
		modals.openContextModal({
			modal: "uno-zero-new-game",
			innerProps: {},
			title: "Spieler hinzufügen",
		});
	};

	return (
		<Center>
			<Stack m="md" w="100%">
				<Title ta="center">Uno Zero</Title>
				<Text ta="center">Niedrig punkten, um hoch zu gewinnen!</Text>
				<Button onClick={handleNewGame}>neues Spiel</Button>
				{finished && (
					<Text ta="center" fw={700}>
						Spiel beendet – der niedrigste Punktestand gewinnt.
					</Text>
				)}
				<SimpleGrid cols={{ base: 1, sm: finished ? 1 : 2 }}>
					{currentPlayerId && !finished && <ScoreCard key={`${currentPlayerId}-${roundsPlayed}`} />}
					<Leaderboard<Score> sortOrder="asc" />
				</SimpleGrid>
			</Stack>
		</Center>
	);
};

export default UnoZero;
