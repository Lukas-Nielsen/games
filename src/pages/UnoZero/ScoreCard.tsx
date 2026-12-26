import { Button, ButtonGroup, Center, NumberInput, ScrollAreaAutosize, Stack, Text, Title } from "@mantine/core";
import { useForm } from "@mantine/form";

import { useGame } from "../../components/GameProvider";
import { calculateTotalPoints, Score, TOTAL_ROUNDS } from "./score";

interface RoundForm {
	points: number | "";
}

export const ScoreCard = () => {
	const { players, currentPlayerId, nextPlayer, previousPlayer, updatePlayerScore, roundsPlayed } = useGame<Score>();
	const currentPlayer = players.find((player) => player.id === currentPlayerId);
	const form = useForm<RoundForm>({
		initialValues: { points: currentPlayer?.score.rounds[roundsPlayed] ?? "" },
		validate: {
			points: (value) => (value === "" ? "Punkte eingeben" : null),
		},
	});

	const handleNext = (values: RoundForm) => {
		if (!currentPlayer || currentPlayerId === null) return;

		const rounds = [...currentPlayer.score.rounds.slice(0, roundsPlayed), Number(values.points)];
		updatePlayerScore(currentPlayerId, {
			...currentPlayer.score,
			rounds,
			total: calculateTotalPoints(rounds),
			finished: rounds.length >= TOTAL_ROUNDS,
		});
		nextPlayer();
	};

	return (
		<ScrollAreaAutosize mah="80vh">
			<Center>
				<Stack gap="xs" renderRoot={(props) => <form {...props} onSubmit={form.onSubmit(handleNext)} />}>
					<Title order={2} ta="center" pos="sticky" top={0} bg="var(--mantine-color-body)" style={{ zIndex: 100 }} p="md">
						{currentPlayer?.name}
					</Title>
					<Text ta="center">
						Runde {roundsPlayed + 1} von {TOTAL_ROUNDS}
					</Text>
					<NumberInput
						autoFocus
						label="Punkte dieser Runde"
						description="Punkte der Karten, die nach Rundenende auf der Hand geblieben sind."
						placeholder="0"
						min={0}
						allowNegative={false}
						allowDecimal={false}
						{...form.getInputProps("points")}
					/>
					<ButtonGroup pos="sticky" bottom={0} style={{ zIndex: 100 }} my="md" w="100%">
						<Button onClick={previousPlayer} color="grape" w="100%" variant="default">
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
