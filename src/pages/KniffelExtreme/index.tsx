import { Alert, Container, Group, SimpleGrid, Stack, Text } from "@mantine/core";
import { useParams } from "react-router";

import { GamePageHeader } from "../../components/GamePageHeader";
import { useGame } from "../../components/GameProvider";
import { useStartNewGame } from "../../components/GameProvider/useStartNewGame";
import { Leaderboard } from "../../components/Leaderboard";
import { Score } from "./score";
import { ScoreCard } from "./ScoreCard";

export const KniffelExtreme = () => {
	const { currentPlayerId, finished, name, players, roundsPlayed } = useGame<Score>();
	const { game } = useParams();
	const startNewGame = useStartNewGame({ gameName: "kniffel-extreme", modalName: "kniffel-extreme-new-game" });

	return (
		<Container size="lg" py="xl">
			<Stack gap="xl">
				<GamePageHeader
					title="Kniffel Extreme"
					category="Würfelspiel · Extreme"
					description="Der größere Spielblock bringt mehr Kombinationen und einen höheren Bonus."
					accentColor="violet"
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
								accentColor="violet"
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
										player.score.bottom.twoPairs,
										player.score.bottom.threePairs,
										player.score.bottom.twoTriplets,
										player.score.bottom.fullHouse,
										player.score.bottom.bigFullHouse,
										player.score.bottom.smallStreet,
										player.score.bottom.bigStreet,
										player.score.bottom.highway,
										player.score.bottom.yahtzee,
										player.score.bottom.yahtzeeExtreme,
										player.score.bottom.tenOrLess,
										player.score.bottom.thirtythreeOrMore,
										player.score.bottom.chance,
										player.score.bottom.superChance,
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
										<Text size="sm">Unterer Teil: {player.score.bottom.total}</Text>
									</Group>
								)}
							/>
						</SimpleGrid>
					</>
				)}
				{(game !== name || players.length === 0) && (
					<Alert title="Kein Kniffel-Extreme-Spiel aktiv">Starte eine Partie, um Spieler hinzuzufügen und den Spielblock zu öffnen.</Alert>
				)}
			</Stack>
		</Container>
	);
};

export default KniffelExtreme;
