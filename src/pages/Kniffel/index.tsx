import { Alert, Container, Group, SimpleGrid, Stack, Text } from "@mantine/core";
import { useParams } from "react-router";

import { GamePageHeader } from "../../components/GamePageHeader";
import { useGame } from "../../components/GameProvider";
import { useStartNewGame } from "../../components/GameProvider/useStartNewGame";
import { Leaderboard } from "../../components/Leaderboard";
import { Score } from "./score";
import { ScoreCard } from "./ScoreCard";

export const Kniffel = () => {
	const { currentPlayerId, finished, name, players, roundsPlayed } = useGame<Score>();
	const { game } = useParams();
	const startNewGame = useStartNewGame({ gameName: "kniffel", modalName: "kniffel-new-game" });

	return (
		<Container size="lg" py="xl">
			<Stack gap="xl">
				<GamePageHeader
					title="Kniffel"
					category="Würfelspiel"
					description="Fülle deinen Spielblock aus und sammle möglichst viele Punkte."
					accentColor="orange"
					hasActiveGame={Boolean(name && players.length > 0)}
					finished={finished}
					onNewGame={startNewGame}
				/>
				{game === name && players.length > 0 && (
					<>
						{finished && <Alert title="Partie beendet">Alle Spielblöcke sind ausgefüllt. Die Endplatzierung steht fest.</Alert>}
						<SimpleGrid cols={{ base: 1, sm: finished ? 1 : 2 }}>
							{currentPlayerId && !finished && <ScoreCard key={`${currentPlayerId}-${roundsPlayed}`} />}
							<Leaderboard<Score>
								accentColor="orange"
								getProgress={(player) => {
									const categories = [
										player.score.top.one,
										player.score.top.two,
										player.score.top.three,
										player.score.top.four,
										player.score.top.five,
										player.score.top.six,
										player.score.bottom.threeOfAKind,
										player.score.bottom.fourOfAKind,
										player.score.bottom.smallStreet,
										player.score.bottom.bigStreet,
										player.score.bottom.fullHouse,
										player.score.bottom.yahtzee,
										player.score.bottom.chance,
									];
									const completed = categories.filter((value) => value !== null).length;
									return {
										value: (completed / categories.length) * 100,
										label: `${completed} von ${categories.length} Feldern ausgefüllt`,
									};
								}}
								renderDetails={(player) => (
									<Group justify="space-between" gap="xs">
										<Text size="sm">Oberer Teil: {player.score.top.totalWithBonus}</Text>
										<Text size="sm">Bonus: {player.score.top.bonus}</Text>
									</Group>
								)}
							/>
						</SimpleGrid>
					</>
				)}
				{(game !== name || players.length === 0) && (
					<Alert title="Kein Kniffel-Spiel aktiv">Starte eine Partie, um Spieler hinzuzufügen und mit dem Spielblock zu beginnen.</Alert>
				)}
			</Stack>
		</Container>
	);
};

export default Kniffel;
