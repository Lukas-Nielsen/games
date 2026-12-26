import { Paper, ScrollArea, Stack, Table, Text, Title } from "@mantine/core";

import { Player } from "../../components/GameProvider";
import { Score } from "./score";

interface RoundTableProps {
	players: Player<Score>[];
}

export const RoundTable = ({ players }: RoundTableProps) => {
	const roundCount = Math.max(0, ...players.map((player) => player.score.rounds.length));

	return (
		<Paper withBorder p="md">
			<Stack gap="sm">
				<Stack gap={2}>
					<Title order={3}>Rundenübersicht</Title>
					<Text size="sm">Erfasste Punkte je Runde</Text>
				</Stack>
				{roundCount === 0 ? (
					<Text size="sm">Es wurden noch keine Runden erfasst.</Text>
				) : (
					<ScrollArea mah={420} type="auto">
						<Table.ScrollContainer minWidth={Math.max(420, 120 + players.length * 140)}>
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
												const points = player.score.rounds[roundIndex];
												return (
													<Table.Td key={player.id}>
														{points === undefined ? "—" : points > 0 ? `+${points}` : points}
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
