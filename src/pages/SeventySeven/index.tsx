import { Alert, Container, SimpleGrid, Stack, Text } from "@mantine/core";
import { useParams } from "react-router";

import { GamePageHeader } from "../../components/GamePageHeader";
import { useGame } from "../../components/GameProvider";
import { useStartNewGame } from "../../components/GameProvider/useStartNewGame";
import { Leaderboard } from "../../components/Leaderboard";
import { RoundTable } from "./RoundTable";
import { Score } from "./score";
import { ScoreCard } from "./ScoreCard";

export const SeventySeven = () => {
	const { currentPlayerId, finished, name, players } = useGame<Score>();
	const { game } = useParams();
	const startNewGame = useStartNewGame({ gameName: "77", modalName: "77-new-game", shouldBeFinished: "one" });
	const highestScore = Math.max(0, ...players.map((player) => player.score.total));
	const losingPlayers = players.filter((player) => player.score.total === highestScore).map((player) => player.name);
	const losingVerb = losingPlayers.length === 1 ? "verliert" : "verlieren";

	return (
		<Container size="lg" py="xl">
			<Stack gap="xl">
				<GamePageHeader
					title="77"
					category="Würfelspiel"
					description="Bei 77 Punkten endet die Partie nach der Runde. Sonst beginnt der Spieler mit der höchsten Gesamtpunktzahl."
					accentColor="violet"
					hasActiveGame={Boolean(name && players.length > 0)}
					finished={finished}
					onNewGame={startNewGame}
				/>

				{game === name && players.length > 0 ? (
					<>
						{finished && (
							<Alert title="Partie beendet" color="red">
								{losingPlayers.join(", ")} {losingVerb} mit {highestScore} Punkten.
							</Alert>
						)}
						<SimpleGrid cols={{ base: 1, sm: finished ? 1 : 2 }}>
							{currentPlayerId && !finished && <ScoreCard key={currentPlayerId} />}
							<Leaderboard<Score>
								title="Rangliste · niedrigster Stand zuerst"
								sortOrder="asc"
								accentColor="violet"
								scoreLabel="Punkte"
								renderDetails={(player) => {
									const latestRound = player.score.rounds.at(-1);
									return latestRound === undefined ? null : (
										<Text size="sm">Letzte Runde: {latestRound > 0 ? `+${latestRound}` : latestRound} Punkte</Text>
									);
								}}
							/>
						</SimpleGrid>
						<RoundTable players={players} />
					</>
				) : (
					<Alert title="Kein 77-Spiel aktiv">Starte eine Partie, um Spieler hinzuzufügen und die erste Runde zu erfassen.</Alert>
				)}
			</Stack>
		</Container>
	);
};

export default SeventySeven;
