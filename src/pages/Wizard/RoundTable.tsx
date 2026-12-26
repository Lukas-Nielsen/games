import { Button, Group, Paper, ScrollArea, Stack, Table, Text, Title } from "@mantine/core";
import { IconArrowBackUp } from "@tabler/icons-react";

import { Player } from "../../components/GameProvider";
import { calculateRoundPoints, isCompleteRound, Score } from "./score";

interface RoundTableProps {
	players: Player<Score>[];
	maxRounds: number;
	undoRoundIndex: number | null;
	onUndoRound: () => void;
}

export const RoundTable = ({ players, maxRounds, undoRoundIndex, onUndoRound }: RoundTableProps) => {
	const roundCount = Math.min(maxRounds, Math.max(0, ...players.map((player) => player.score.rounds.length)));

	return (
		<Paper withBorder p="md">
			<Stack gap="sm">
				<Group justify="space-between" align="flex-start">
					<Stack gap={2}>
						<Title order={3}>Rundenübersicht</Title>
						<Text size="sm">Gebot / Stiche · Punkte</Text>
					</Stack>
					{undoRoundIndex !== null && (
						<Button type="button" variant="default" leftSection={<IconArrowBackUp size={16} />} onClick={onUndoRound}>
							Runde {undoRoundIndex + 1} zurücksetzen
						</Button>
					)}
				</Group>

				{roundCount === 0 ? (
					<Text size="sm">Es wurden noch keine Vorhersagen erfasst.</Text>
				) : (
					<ScrollArea mah={420} type="auto">
						<Table.ScrollContainer minWidth={Math.max(420, 120 + players.length * 150)}>
							<Table striped highlightOnHover withTableBorder withColumnBorders>
								<Table.Thead>
									<Table.Tr>
										<Table.Th scope="col">Runde</Table.Th>
										{players.map((player) => (
											<Table.Th key={player.id} scope="col">
												{player.name}
											</Table.Th>
										))}
									</Table.Tr>
								</Table.Thead>
								<Table.Tbody>
									{Array.from({ length: roundCount }, (_, roundIndex) => (
										<Table.Tr key={roundIndex}>
											<Table.Th scope="row">{roundIndex + 1}</Table.Th>
											{players.map((player) => {
												const round = player.score.rounds[roundIndex];
												const points = isCompleteRound(round) ? calculateRoundPoints(round) : null;
												const bidAndTricks = round ? `${round.bid ?? "—"} / ${round.tricksWon ?? "—"}` : "—";
												const pointLabel = points === null ? "" : ` · ${points > 0 ? "+" : ""}${points}`;

												return (
													<Table.Td key={player.id}>
														<Text size="sm">
															{bidAndTricks}
															{pointLabel}
														</Text>
													</Table.Td>
												);
											})}
										</Table.Tr>
									))}
								</Table.Tbody>
							</Table>
						</Table.ScrollContainer>
					</ScrollArea>
				)}
			</Stack>
		</Paper>
	);
};
