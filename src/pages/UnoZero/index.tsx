import { Alert, Container, SimpleGrid, Stack, Text } from "@mantine/core";
import { useParams } from "react-router";

import { GamePageHeader } from "../../components/GamePageHeader";
import { useGame } from "../../components/GameProvider";
import { useStartNewGame } from "../../components/GameProvider/useStartNewGame";
import { Leaderboard } from "../../components/Leaderboard";
import { Score, TOTAL_ROUNDS } from "./score";
import { ScoreCard } from "./ScoreCard";

export const UnoZero = () => {
	const { currentPlayerId, finished, name, players, roundsPlayed } = useGame<Score>();
	const { game } = useParams();
	const startNewGame = useStartNewGame({ gameName: "uno-zero", modalName: "uno-zero-new-game" });

	return (
		<Container size="lg" py="xl">
			<Stack gap="xl">
				<GamePageHeader
					title="Uno Zero"
					category="Kartenspiel"
					description="Wenig Punkte sind besser – null ist das Ziel. Erfasst nach jeder Runde die Punkte der übrigen Handkarten."
					accentColor="teal"
					hasActiveGame={Boolean(name && players.length > 0)}
					finished={finished}
					onNewGame={startNewGame}
				/>
				{game === name && players.length > 0 ? (
					<>
						{finished && <Alert title="Partie beendet">Der niedrigste Punktestand gewinnt.</Alert>}
						<SimpleGrid cols={{ base: 1, sm: finished ? 1 : 2 }}>
							{currentPlayerId && !finished && <ScoreCard key={`${currentPlayerId}-${roundsPlayed}`} />}
							<Leaderboard<Score>
								sortOrder="asc"
								scoreLabel="Strafpunkte"
								accentColor="teal"
								getProgress={(player) => ({
									value: (player.score.rounds.length / TOTAL_ROUNDS) * 100,
									label: `${player.score.rounds.length} von ${TOTAL_ROUNDS} Runden gespielt`,
								})}
								renderDetails={(player) => {
									const latestRound = player.score.rounds.at(-1);
									return latestRound === undefined ? null : <Text size="sm">Letzte Runde: {latestRound} Strafpunkte</Text>;
								}}
							/>
						</SimpleGrid>
					</>
				) : (
					<Alert title="Kein Uno-Zero-Spiel aktiv">Starte eine Partie, um Spieler hinzuzufügen und die erste Runde zu erfassen.</Alert>
				)}
			</Stack>
		</Container>
	);
};

export default UnoZero;
