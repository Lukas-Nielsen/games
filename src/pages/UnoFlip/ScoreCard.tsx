import { Button, ButtonGroup, Center, NumberInput, ScrollAreaAutosize, Stack, Text, Title } from "@mantine/core";
import { useForm } from "@mantine/form";

import { useGame } from "../../components/GameProvider";
import { calculateTotalPoints, isFinished, Score } from "./score";

interface RoundForm {
	points: number | "";
}

export const ScoreCard = () => {
	const { players, currentPlayerId, nextPlayer, previousPlayer, updatePlayerScore, roundsPlayed } = useGame<Score>();
	const currentPlayer = players.find((player) => player.id === currentPlayerId);

	const form = useForm<RoundForm>({
		name: "uno-flip-round",
		initialValues: { points: currentPlayer?.score.rounds[roundsPlayed] ?? "" },
		validate: {
			points: (value) => (value === "" ? "Punkte eingeben" : null),
		},
	});

	const handleNext = (values: RoundForm) => {
		if (!currentPlayer || currentPlayerId === null) return;

		const rounds = [...currentPlayer.score.rounds.slice(0, roundsPlayed), Number(values.points)];
		const total = calculateTotalPoints(rounds);

		updatePlayerScore(currentPlayerId, {
			...currentPlayer.score,
			rounds,
			total,
			finished: isFinished(total),
		});
		nextPlayer();
	};

	return (
		<ScrollAreaAutosize mah="80vh">
			<Center>
				<Stack gap="md" renderRoot={(props) => <form {...props} onSubmit={form.onSubmit(handleNext)} />}>
					<Title order={2} ta="center">
						{currentPlayer?.name}
					</Title>
					<Text ta="center" size="sm">
						Punkte dieser Runde
					</Text>
					<NumberInput
						autoFocus
						label="Punkte"
						description="Summe der Punkte für alle Karten der Gegner."
						placeholder="0"
						min={0}
						allowNegative={false}
						allowDecimal={false}
						{...form.getInputProps("points")}
					/>
					<ButtonGroup pos="sticky" bottom={0} style={{ zIndex: 100 }} my="md" w="100%">
						<Button onClick={previousPlayer} w="100%" variant="default">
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
