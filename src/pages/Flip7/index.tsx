import { Alert, Container, SimpleGrid, Stack, Text } from "@mantine/core";
import { useParams } from "react-router";

import { GamePageHeader } from "../../components/GamePageHeader";
import { useGame } from "../../components/GameProvider";
import { useStartNewGame } from "../../components/GameProvider/useStartNewGame";
import { Leaderboard } from "../../components/Leaderboard";
import { RoundTable } from "./RoundTable";
import { Score, TARGET_SCORE } from "./score";
import { ScoreCard } from "./ScoreCard";

export const Flip7 = () => {
	const { currentPlayerId, finished, name, players, roundsPlayed } = useGame<Score>();
	const { game } = useParams();
	const startNewGame = useStartNewGame({
		gameName: "flip-7",
		modalName: "flip-7-new-game",
		shouldBeFinished: "one",
	});

	return (
		<Container size="lg" py="xl">
			<Stack gap="xl">
				<GamePageHeader
					title="Flip 7"
					category="Kartenspiel"
					description="Notiere die Punkte jeder Runde und erreiche als Erste 200 Punkte."
					accentColor="orange"
					hasActiveGame={Boolean(name && players.length > 0)}
					finished={finished}
					onNewGame={startNewGame}
				/>

				{game === name && players.length > 0 ? (
					<>
						{finished && (
							<Alert title="Partie beendet">Der höchste Punktestand gewinnt. Starte eine neue Partie für eine weitere Runde.</Alert>
						)}
						<SimpleGrid cols={{ base: 1, sm: finished ? 1 : 2 }}>
							{currentPlayerId && !finished && <ScoreCard key={`${currentPlayerId}-${roundsPlayed}`} />}
							<Leaderboard<Score>
								accentColor="orange"
								scoreLabel="Punkte"
								getProgress={(player) => ({
									value: (player.score.total / TARGET_SCORE) * 100,
									label: `${player.score.total} von ${TARGET_SCORE} Punkten`,
								})}
								renderDetails={(player) => {
									const latestRound = player.score.rounds.at(-1);
									return latestRound === undefined ? null : <Text size="sm">Letzte Runde: {latestRound} Punkte</Text>;
								}}
							/>
						</SimpleGrid>
						<RoundTable players={players} />
					</>
				) : (
					<Alert title="Kein Flip-7-Spiel aktiv">Starte eine Partie, um Spieler hinzuzufügen und die erste Runde zu erfassen.</Alert>
				)}
			</Stack>
		</Container>
	);
};

export default Flip7;
