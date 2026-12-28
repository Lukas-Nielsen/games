import { ScrollArea, Table } from "@mantine/core";

import { Player } from "../../components/GameProvider";
import { Score } from "./score";

interface RoundTableProps {
	players: Player<Score>[];
}

export const RoundTable = ({ players }: RoundTableProps) => {
	const roundCount = Math.max(0, ...players.map((player) => player.score.rounds.length));
	if (roundCount === 0) return null;

	return (
		<ScrollArea>
			<Table striped withTableBorder withColumnBorders>
				<Table.Thead>
					<Table.Tr>
						<Table.Th>Runde</Table.Th>
						{players.map((player) => (
							<Table.Th key={player.id}>{player.name}</Table.Th>
						))}
					</Table.Tr>
				</Table.Thead>
				<Table.Tbody>
					{Array.from({ length: roundCount }, (_, index) => (
						<Table.Tr key={index}>
							<Table.Td>{index + 1}</Table.Td>
							{players.map((player) => (
								<Table.Td key={player.id}>{player.score.rounds[index] ?? "—"}</Table.Td>
							))}
						</Table.Tr>
					))}
				</Table.Tbody>
			</Table>
		</ScrollArea>
	);
};
