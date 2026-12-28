import { Alert, Container, SimpleGrid, Stack, Text } from "@mantine/core";
import { useParams } from "react-router";

import { GamePageHeader } from "../../components/GamePageHeader";
import { useGame } from "../../components/GameProvider";
import { useStartNewGame } from "../../components/GameProvider/useStartNewGame";
import { Leaderboard } from "../../components/Leaderboard";
import { RoundTable } from "./RoundTable";
import { Score, TARGET_SCORE } from "./score";
import { ScoreCard } from "./ScoreCard";

export const UnoFlip = () => {
	const { currentPlayerId, finished, name, players, roundsPlayed } = useGame<Score>();
	const { game } = useParams();
	const startNewGame = useStartNewGame({
		gameName: "uno-flip",
		modalName: "uno-flip-new-game",
		shouldBeFinished: "one",
	});

	const winners = players
		.filter((player) => player.score.total === Math.max(0, ...players.map((entry) => entry.score.total)))
		.map((player) => player.name);

	return (
		<Container size="lg" py="xl">
			<Stack gap="xl">
				<GamePageHeader
					title="UNO Flip"
					category="Kartenspiel"
					description="Erreiche als Erste 500 Punkte und addiere dafür in jeder Runde die Kartenpunkte deiner Gegner."
					accentColor="pink"
					hasActiveGame={Boolean(name && players.length > 0)}
					finished={finished}
					onNewGame={startNewGame}
				/>

				{game === name && players.length > 0 ? (
					<>
						{finished && (
							<Alert title="Partie beendet">
								{winners.join(" und ")} {winners.length === 1 ? "gewinnt" : "gewinnen"} mit dem höchsten Punktestand.
							</Alert>
						)}
						<SimpleGrid cols={{ base: 1, sm: finished ? 1 : 2 }}>
							{currentPlayerId && !finished && <ScoreCard key={`${currentPlayerId}-${roundsPlayed}`} />}
							<Leaderboard<Score>
								accentColor="pink"
								scoreLabel="Punkte"
								getProgress={(player) => ({
									value: (player.score.total / TARGET_SCORE) * 100,
									label: `${player.score.total} von ${TARGET_SCORE} Punkten`,
								})}
								renderDetails={(player) => {
									const latestRound = player.score.rounds.at(-1);
									return latestRound === undefined ? null : <Text size="sm">Letzte Runde: +{latestRound} Punkte</Text>;
								}}
							/>
						</SimpleGrid>
						<RoundTable players={players} />
					</>
				) : (
					<Alert title="Kein UNO-Flip-Spiel aktiv">Starte eine Partie, um Spieler hinzuzufügen und die erste Runde zu erfassen.</Alert>
				)}
			</Stack>
		</Container>
	);
};

export default UnoFlip;
