import { Button, ButtonGroup, Center, NumberInput, ScrollAreaAutosize, Stack, Text, Title } from "@mantine/core";
import { useForm } from "@mantine/form";

import { useGame } from "../../components/GameProvider";
import { calculateTotalPoints, isFinished, Score } from "./score";

interface RoundForm {
	points: number | "";
}

export const ScoreCard = () => {
	const { players, currentPlayerId, nextPlayer, previousPlayer, updatePlayerScore, updateGame, roundsPlayed } = useGame<Score>();
	const currentPlayer = players.find((player) => player.id === currentPlayerId);
	const form = useForm<RoundForm>({
		initialValues: { points: currentPlayer?.score.rounds[roundsPlayed] ?? "" },
		validate: {
			points: (value) => {
				if (value === "") return "Punkte eingeben";
				if (!Number.isInteger(value)) return "Nur ganze Punkte sind erlaubt.";
				return null;
			},
		},
	});

	const handleNext = (values: RoundForm) => {
		if (!currentPlayer || currentPlayerId === null) return;

		const rounds = [...currentPlayer.score.rounds.slice(0, roundsPlayed), Number(values.points)];
		updatePlayerScore(currentPlayerId, {
			...currentPlayer.score,
			rounds,
			total: calculateTotalPoints(rounds),
			finished: isFinished(calculateTotalPoints(rounds)),
		});

		const isLastPlayerInRound = [...players].sort((a, b) => a.order - b.order).at(-1)?.id === currentPlayerId;

		if (isLastPlayerInRound) {
			const totals = players.map((player) =>
				calculateTotalPoints(player.id === currentPlayerId ? rounds : player.score.rounds.slice(0, roundsPlayed + 1)),
			);
			if (totals.some(isFinished)) {
				players.forEach((player) => {
					const playerRounds = player.id === currentPlayerId ? rounds : player.score.rounds.slice(0, roundsPlayed + 1);
					updatePlayerScore(player.id, {
						...player.score,
						rounds: playerRounds,
						total: calculateTotalPoints(playerRounds),
						finished: true,
					});
				});
				updateGame({ finished: true });
				return;
			}
		}

		nextPlayer();
	};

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
						description="Negative Kartenwerte, zum Beispiel −2 oder −10, sind erlaubt."
						placeholder="0"
						allowDecimal={false}
						{...form.getInputProps("points")}
					/>
					<ButtonGroup pos="sticky" bottom={0} my="md" w="100%">
						<Button type="button" onClick={previousPlayer} w="100%" variant="default">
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
