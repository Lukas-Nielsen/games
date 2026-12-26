import { Alert, Badge, Container, Group, Paper, SimpleGrid, Stack, Text } from "@mantine/core";
import { modals } from "@mantine/modals";
import { useParams } from "react-router";

import { GamePageHeader } from "../../components/GamePageHeader";
import { useGame } from "../../components/GameProvider";
import { useStartNewGame } from "../../components/GameProvider/useStartNewGame";
import { Leaderboard } from "../../components/Leaderboard";
import { RoundTable } from "./RoundTable";
import {
	calculateRoundPoints,
	calculateTotalPoints,
	getCurrentRoundIndex,
	getMaxRounds,
	getUndoRoundIndex,
	isBiddingPhase,
	isCompleteRound,
	isValidWizardScore,
	Score,
} from "./score";
import { ScoreCard } from "./ScoreCard";

export const Wizard = () => {
	const { currentPlayerId, finished, name, players, rotateStartPlayerAfterRounds, setActivePlayer, setPlayerOrder, updateGame, updatePlayerScore } =
		useGame<Score>();
	const { game } = useParams();
	const maxRounds = getMaxRounds(players.length);
	const hasWizardGame =
		game === name && players.length >= 2 && players.length <= 6 && players.every((player) => isValidWizardScore(player.score, players.length));
	const scores = hasWizardGame ? players.map((player) => player.score) : [];
	const roundIndex = getCurrentRoundIndex(scores);
	const currentRound = Math.min(maxRounds, roundIndex + 1);
	const enteringBids = isBiddingPhase(scores, roundIndex);
	const undoRoundIndex = hasWizardGame ? getUndoRoundIndex(scores, maxRounds) : null;

	const handleUndoRound = () => {
		if (undoRoundIndex === null) return;

		modals.openConfirmModal({
			title: "Runde zurücksetzen?",
			children: `Alle Vorhersagen und Stiche aus Runde ${undoRoundIndex + 1} werden für alle Spieler entfernt.`,
			labels: { confirm: "Runde zurücksetzen", cancel: "Abbrechen" },
			confirmProps: { color: "red" },
			onConfirm: () => {
				const rotationPeriod = rotateStartPlayerAfterRounds && rotateStartPlayerAfterRounds > 0 ? rotateStartPlayerAfterRounds : null;
				const completedRounds = undoRoundIndex;
				const rotations = rotationPeriod ? Math.floor(completedRounds / rotationPeriod) : 0;
				const orderedPlayers = players
					.map((player) => ({
						id: player.id,
						order: (((player.originalOrder - rotations) % players.length) + players.length) % players.length,
					}))
					.sort((left, right) => left.order - right.order);

				players.forEach((player) => {
					const rounds = player.score.rounds.slice(0, undoRoundIndex);
					updatePlayerScore(player.id, { ...player.score, rounds, total: calculateTotalPoints(rounds), finished: false });
				});
				setPlayerOrder(orderedPlayers.map((player) => player.id));
				setActivePlayer(orderedPlayers[0].id);
				updateGame({
					finished: false,
					roundsPlayed: completedRounds,
					roundsSinceRotation: rotationPeriod ? completedRounds % rotationPeriod : completedRounds,
				});
			},
		});
	};

	const startNewGame = useStartNewGame({ gameName: "wizard", modalName: "wizard-new-game", rotateStartPlayerAfterRounds: 2 });

	return (
		<Container size="lg" py="xl">
			<Stack gap="xl">
				<GamePageHeader
					title="Wizard"
					category="Stichspiel"
					description="Schätze deine Stiche voraus und sammle Punkte für jede richtige Vorhersage."
					accentColor="blue"
					hasActiveGame={Boolean(name && players.length > 0)}
					finished={finished}
					onNewGame={startNewGame}
				/>

				{hasWizardGame && (
					<>
						{!finished && (
							<Paper withBorder p="md">
								<Group justify="space-between">
									<Stack gap={2}>
										<Text fw={600}>
											Runde {currentRound} von {maxRounds}
										</Text>
										<Text size="sm">{enteringBids ? "Alle geben ihre Vorhersage ab" : "Erfasste Stiche dieser Runde"}</Text>
									</Stack>
									<Badge>{enteringBids ? "Vorhersagen" : "Auswertung"}</Badge>
								</Group>
							</Paper>
						)}
						{finished && (
							<Alert title="Partie beendet">Die Endplatzierung steht fest. Starte eine neue Partie, um erneut zu spielen.</Alert>
						)}
						<SimpleGrid cols={{ base: 1, sm: 2 }}>
							{currentPlayerId && !finished && <ScoreCard key={currentPlayerId} />}
							<Leaderboard<Score>
								accentColor="blue"
								getProgress={(player) => {
									const completedRounds = (player.score.rounds ?? []).filter(isCompleteRound).length;
									return {
										value: maxRounds === 0 ? 0 : (completedRounds / maxRounds) * 100,
										label: `${completedRounds} von ${maxRounds} Runden abgeschlossen`,
									};
								}}
								renderDetails={(player) => {
									const rounds = player.score.rounds ?? [];
									const latestRound = rounds[rounds.length - 1];
									if (!latestRound) return null;

									if (isCompleteRound(latestRound)) {
										const points = calculateRoundPoints(latestRound);
										return (
											<Text size="sm">
												Letzte Runde: {latestRound.bid} angesagt, {latestRound.tricksWon} erhalten · {points > 0 ? "+" : ""}
												{points} Punkte
											</Text>
										);
									}

									return (
										<Text size="sm">
											{enteringBids
												? `Aktuelles Gebot: ${latestRound.bid ?? "—"}`
												: `Gebot: ${latestRound.bid ?? "—"} · Stiche noch offen`}
										</Text>
									);
								}}
							/>
						</SimpleGrid>
						<RoundTable players={players} maxRounds={maxRounds} undoRoundIndex={undoRoundIndex} onUndoRound={handleUndoRound} />
					</>
				)}

				{!hasWizardGame && (
					<Alert title={game === name && players.length > 0 ? "Ungültiger Wizard-Spielstand" : "Kein Wizard-Spiel aktiv"}>
						{game === name && players.length > 0
							? "Der gespeicherte Spielstand enthält keine Wizard-Runden. Starte eine neue Partie, um fortzufahren."
							: "Starte eine Partie, um Spieler hinzuzufügen und mit der ersten Runde zu beginnen."}
					</Alert>
				)}
			</Stack>
		</Container>
	);
};

export default Wizard;
