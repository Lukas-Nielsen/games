import { Alert, Container, SimpleGrid, Stack, Text } from "@mantine/core";
import { useParams } from "react-router";

import { GamePageHeader } from "../../components/GamePageHeader";
import { useGame } from "../../components/GameProvider";
import { useStartNewGame } from "../../components/GameProvider/useStartNewGame";
import { Leaderboard } from "../../components/Leaderboard";
import { RoundTable } from "./RoundTable";
import { Score, TARGET_SCORE } from "./score";
import { ScoreCard } from "./ScoreCard";

export const Skyjo = () => {
	const { currentPlayerId, finished, name, players } = useGame<Score>();
	const { game } = useParams();
	const startNewGame = useStartNewGame({ gameName: "skyjo", modalName: "skyjo-new-game", shouldBeFinished: "one" });
	const lowestScore = players.length > 0 ? Math.min(...players.map((player) => player.score.total)) : 0;
	const winners = players.filter((player) => player.score.total === lowestScore).map((player) => player.name);

	return (
		<Container size="lg" py="xl">
			<Stack gap="xl">
				<GamePageHeader
					title="Skyjo"
					category="Kartenspiel"
					description="Nach jeder Runde die Punktzahl der Handkarten erfassen. Bei 100 Punkten endet die Partie – der niedrigste Gesamtstand gewinnt."
					accentColor="cyan"
					hasActiveGame={Boolean(name && players.length > 0)}
					finished={finished}
					onNewGame={startNewGame}
				/>

				{game === name && players.length > 0 ? (
					<>
						{finished && (
							<Alert title="Partie beendet" color="cyan">
								{winners.join(", ")} gewinnt{winners.length === 1 ? "" : "en"} mit {lowestScore} Punkten.
							</Alert>
						)}
						<SimpleGrid cols={{ base: 1, sm: finished ? 1 : 2 }}>
							{currentPlayerId && !finished && <ScoreCard key={currentPlayerId} />}
							<Leaderboard<Score>
								title="Rangliste · niedrigster Stand zuerst"
								sortOrder="asc"
								accentColor="cyan"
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
					<Alert title="Kein Skyjo-Spiel aktiv">Starte eine Partie, um Spieler hinzuzufügen und die erste Runde zu erfassen.</Alert>
				)}
			</Stack>
		</Container>
	);
};

export default Skyjo;
