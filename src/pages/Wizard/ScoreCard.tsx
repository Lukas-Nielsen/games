import { Badge, Button, Group, NumberInput, Paper, Stack, Text, Title } from "@mantine/core";
import { useForm } from "@mantine/form";
import { modals } from "@mantine/modals";
import { useEffect } from "react";

import { useGame } from "../../components/GameProvider";
import { calculateTotalPoints, getCurrentRoundIndex, getMaxRounds, isBiddingPhase, isCompleteRound, Score, ScoreRound } from "./score";

interface WizardFormValues {
	bid: number | string | null;
	tricksWon: number | string | null;
}

const validateCount = (value: number | string | null, max: number): string | null => {
	if (value === null || value === "" || !Number.isInteger(Number(value))) {
		return "Bitte gib eine ganze Zahl ein.";
	}

	if (Number(value) < 0 || Number(value) > max) {
		return `Der Wert muss zwischen 0 und ${max} liegen.`;
	}

	return null;
};

export const ScoreCard = () => {
	const { players, currentPlayerId, nextPlayer, previousPlayer, updatePlayerScore } = useGame<Score>();
	const player = players.find((p) => p.id === currentPlayerId);
	const maxRounds = getMaxRounds(players.length);
	const scores = players.map((entry) => entry.score);
	const roundIndex = getCurrentRoundIndex(scores);
	const handSize = roundIndex + 1;
	const enteringBid = isBiddingPhase(scores, roundIndex);
	const inputKey = `${currentPlayerId}-${roundIndex}-${enteringBid ? "bid" : "tricks"}`;
	const form = useForm<WizardFormValues>({
		mode: "controlled",
		initialValues: { bid: "", tricksWon: "" },
		validate: {
			bid: (value) => {
				if (!enteringBid) return null;
				const error = validateCount(value, handSize);
				if (error) return error;
			},
			tricksWon: (value) => (!enteringBid ? validateCount(value, handSize) : null),
		},
	});

	useEffect(() => {
		const round = player?.score.rounds?.[roundIndex];
		const values = {
			bid: round?.bid ?? "",
			tricksWon: enteringBid ? "" : (round?.tricksWon ?? ""),
		};
		form.setValues(values);
		form.resetDirty(values);
	}, [currentPlayerId, enteringBid, player, roundIndex]);

	const handleNext = (values: WizardFormValues) => {
		if (!player || !currentPlayerId) {
			return;
		}

		const rounds = [...(player.score.rounds ?? [])];
		const currentRound: ScoreRound = rounds[roundIndex] ?? { bid: null, tricksWon: null };
		const updatedRound: ScoreRound = enteringBid
			? { bid: Number(values.bid), tricksWon: null }
			: { ...currentRound, tricksWon: Number(values.tricksWon) };
		rounds[roundIndex] = updatedRound;

		const finished = !enteringBid && rounds.length >= maxRounds && rounds.slice(0, maxRounds).every(isCompleteRound);
		const score: Score = {
			...player.score,
			rounds,
			total: calculateTotalPoints(rounds),
			finished,
		};

		updatePlayerScore(currentPlayerId, score);
		nextPlayer();
	};

	const handlePrevious = () => {
		if (!form.isDirty()) {
			previousPlayer();
			return;
		}

		modals.openConfirmModal({
			title: "Eingabe verwerfen?",
			children: "Die noch nicht gespeicherte Eingabe geht verloren, wenn du zum vorherigen Spieler wechselst.",
			labels: { confirm: "Eingabe verwerfen", cancel: "Weiter eingeben" },
			onConfirm: previousPlayer,
		});
	};

	return (
		<Paper component="form" withBorder p="lg" onSubmit={form.onSubmit(handleNext)}>
			<Stack gap="md">
				<Group justify="space-between" align="flex-start">
					<Stack gap={4}>
						<Text size="sm">
							Runde {Math.min(handSize, maxRounds)} von {maxRounds}
						</Text>
						<Title order={2}>{player?.name ?? "Spieler"}</Title>
					</Stack>
					<Badge>{enteringBid ? "Vorhersage" : "Stiche erfassen"}</Badge>
				</Group>

				<Text size="sm">
					{enteringBid
						? `Wie viele der ${handSize} möglichen Stiche wirst du gewinnen?`
						: "Trage ein, wie viele Stiche du tatsächlich gewonnen hast."}
				</Text>

				{!enteringBid && <Text fw={600}>Deine Vorhersage: {player?.score.rounds?.[roundIndex]?.bid ?? "—"}</Text>}

				{enteringBid ? (
					<NumberInput
						key={inputKey}
						autoFocus
						label="Vorhersage"
						placeholder="0"
						min={0}
						max={handSize}
						allowNegative={false}
						allowDecimal={false}
						clampBehavior="strict"
						{...form.getInputProps("bid")}
					/>
				) : (
					<NumberInput
						key={inputKey}
						autoFocus
						label="Erhaltene Stiche"
						placeholder="0"
						min={0}
						max={handSize}
						allowNegative={false}
						allowDecimal={false}
						clampBehavior="strict"
						{...form.getInputProps("tricksWon")}
					/>
				)}
				<Text size="xs">Exakte Vorhersage: 20 Punkte plus 10 je Stich. Bei Abweichung: minus 10 je Stich.</Text>

				<Group grow>
					<Button type="button" variant="default" onClick={handlePrevious}>
						Zurück
					</Button>
					<Button type="submit">Weiter</Button>
				</Group>
			</Stack>
		</Paper>
	);
};
