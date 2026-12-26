import { Card, Group, ScrollAreaAutosize, Stack, Text, Title } from "@mantine/core";
import { IconActivity, IconHourglassHigh, IconLaurelWreath, IconLaurelWreath1, IconLaurelWreath2, IconLaurelWreath3 } from "@tabler/icons-react";

import { ScoreBase, useGame } from "../GameProvider";

interface LeaderboardProps {
	sortOrder?: "asc" | "desc";
}

export const Leaderboard = <Score extends ScoreBase>({ sortOrder = "desc" }: LeaderboardProps) => {
	const { players, currentPlayerId, finished } = useGame<Score>();

	const podium = [
		{ bg: "gold", c: "black" },
		{ bg: "silver", c: "black" },
		{ bg: "#CE8946", c: "black" },
	];

	return (
		<ScrollAreaAutosize mah="80vh">
			<Stack mx="md">
				{[...players]
					.sort((a, b) => (sortOrder === "asc" ? a.score.total - b.score.total : b.score.total - a.score.total))
					.map((player, index) => {
						const active = currentPlayerId === player.id;
						return (
							<Card
								key={player.id}
								withBorder
								shadow="md"
								bg={index < 3 ? podium[index].bg : undefined}
								c={index < 3 ? podium[index].c : undefined}
								style={{ userSelect: "none" }}
							>
								<Group>
									<Group w="5rem" justify="center">
										{(finished || !active) && player.score.finished && index === 0 && <IconLaurelWreath1 />}
										{(finished || !active) && player.score.finished && index === 1 && <IconLaurelWreath2 />}
										{(finished || !active) && player.score.finished && index === 2 && <IconLaurelWreath3 />}
										{(finished || !active) && player.score.finished && index > 2 && <IconLaurelWreath />}
										{!player.score.finished && !active && <IconHourglassHigh />}
										{active && !finished && <IconActivity />}
									</Group>
									<Stack>
										<Title ta="center" fz="h3">
											{player.name}
										</Title>
										<Text ta="center">Punkte: {player.score.total}</Text>
									</Stack>
								</Group>
							</Card>
						);
					})}
			</Stack>
		</ScrollAreaAutosize>
	);
};
