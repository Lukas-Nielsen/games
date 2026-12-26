import { Button, ButtonGroup, Center, NumberInput, Paper, ScrollAreaAutosize, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import { useForm } from "@mantine/form";

import { useGame } from "../../components/GameProvider";
import { calculateTotalPoints, getHighestScoringPlayers, getRoundTurnOrder, isFinished, isValidRoundPoints, PENALTY_POINTS, Score } from "./score";
import classes from "./ScoreCard.module.css";

interface RoundForm {
	points: number | "";
}

export const ScoreCard = () => {
	const { players, currentPlayerId, startingPlayerId, setActivePlayer, setStartingPlayer, updatePlayerScore, updateGame, roundsPlayed } =
		useGame<Score>();
	const currentPlayer = players.find((player) => player.id === currentPlayerId);
	const roundIsComplete = players.length > 0 && players.every((player) => player.score.rounds[roundsPlayed] !== undefined);
	const highestScoringPlayers = roundIsComplete
		? getHighestScoringPlayers(players.map((player) => ({ id: player.id, name: player.name, order: player.order, total: player.score.total })))
		: [];
	const form = useForm<RoundForm>({
		name: "seventy-seven-round",
		initialValues: { points: currentPlayer?.score.rounds[roundsPlayed] ?? "" },
		validate: {
			points: (value) => {
				if (value === "") return "Punkte eingeben";
				return isValidRoundPoints(value) ? null : `Erlaubt sind 0 oder mehr Punkte oder genau ${PENALTY_POINTS}.`;
			},
		},
	});

	const getTurnOrder = () => getRoundTurnOrder(players, startingPlayerId);

	const handlePrevious = () => {
		const turnOrder = getTurnOrder();
		const currentIndex = turnOrder.findIndex((player) => player.id === currentPlayerId);
		if (turnOrder.length < 2 || currentIndex < 0) return;

		setActivePlayer(turnOrder[(currentIndex - 1 + turnOrder.length) % turnOrder.length].id);
	};

	const handleSelectStarter = (playerId: string) => {
		if (!roundIsComplete || highestScoringPlayers.length < 2 || !highestScoringPlayers.some((player) => player.id === playerId)) return;

		updateGame({ roundsPlayed: roundsPlayed + 1 });
		setStartingPlayer(playerId);
		setActivePlayer(playerId);
	};

	const handleNext = (values: RoundForm) => {
		if (!currentPlayer || currentPlayerId === null) return;

		const rounds = [...currentPlayer.score.rounds.slice(0, roundsPlayed), Number(values.points)];
		const total = calculateTotalPoints(rounds);
		const wasAlreadyScoredThisRound = currentPlayer.score.rounds[roundsPlayed] !== undefined;
		const updatedScore = { ...currentPlayer.score, rounds, total };

		updatePlayerScore(currentPlayerId, updatedScore);

		const turnOrder = getTurnOrder();
		const currentIndex = turnOrder.findIndex((player) => player.id === currentPlayerId);
		if (wasAlreadyScoredThisRound) {
			if (currentIndex >= 0 && turnOrder.length > 1) {
				setActivePlayer(turnOrder[(currentIndex + 1) % turnOrder.length].id);
			}
			return;
		}

		const nextUnplayedPlayer = Array.from(
			{ length: turnOrder.length - 1 },
			(_, index) => turnOrder[(currentIndex + index + 1) % turnOrder.length],
		).find((player) => player.score.rounds[roundsPlayed] === undefined);

		if (nextUnplayedPlayer) {
			setActivePlayer(nextUnplayedPlayer.id);
			return;
		}

		const scores = players.map((player) => ({
			id: player.id,
			name: player.name,
			order: player.order,
			total: player.id === currentPlayerId ? total : player.score.total,
		}));
		const highestScoringPlayers = getHighestScoringPlayers(scores);
		const gameIsFinished = players.some((player) => isFinished(player.id === currentPlayerId ? total : player.score.total));

		if (gameIsFinished) {
			players.forEach((player) =>
				updatePlayerScore(player.id, { ...(player.id === currentPlayerId ? updatedScore : player.score), finished: true }),
			);
			updateGame({ roundsPlayed: roundsPlayed + 1, finished: true });
			return;
		}

		if (highestScoringPlayers.length > 1) return;

		const startingPlayerId = highestScoringPlayers[0]?.id;
		if (!startingPlayerId) return;

		updateGame({ roundsPlayed: roundsPlayed + 1 });
		setStartingPlayer(startingPlayerId);
		setActivePlayer(startingPlayerId);
	};

	if (roundIsComplete && highestScoringPlayers.length > 1) {
		return (
			<Paper withBorder p="md">
				<Stack gap="sm">
					<Title order={3}>Gleichstand beim Gesamtpunktestand</Title>
					<Text size="sm">Würfelt aus, wer die nächste Runde beginnt, und wählt dann diese Person aus:</Text>
					<SimpleGrid cols={{ base: 1, xs: 2 }}>
						{highestScoringPlayers.map((player) => (
							<Button key={player.id} type="button" variant="default" onClick={() => handleSelectStarter(player.id)}>
								{player.name} beginnt
							</Button>
						))}
					</SimpleGrid>
				</Stack>
			</Paper>
		);
	}

	return (
		<ScrollAreaAutosize mah="80vh">
			<Center>
				<Stack gap="xs" renderRoot={(props) => <form {...props} onSubmit={form.onSubmit(handleNext)} />}>
					<Title order={2} ta="center">
						{currentPlayer?.name}
					</Title>
					<Text ta="center">Runde {roundsPlayed + 1}</Text>
					<NumberInput
						autoFocus
						label="Punkte dieser Runde"
						description="0 oder mehr Punkte; −7 ist ebenfalls möglich."
						placeholder="0"
						min={PENALTY_POINTS}
						allowNegative
						allowDecimal={false}
						hideControls
						{...form.getInputProps("points")}
					/>
					<ButtonGroup pos="sticky" bottom={0} className={classes.stickyActions} my="md" w="100%">
						<Button type="button" onClick={handlePrevious} color="grape" w="100%" variant="default">
							zurück
						</Button>
						<Button type="submit" w="100%">
							weiter
						</Button>
					</ButtonGroup>
				</Stack>
			</Center>
		</ScrollAreaAutosize>
	);
};
