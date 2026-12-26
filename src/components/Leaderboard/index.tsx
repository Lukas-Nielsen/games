/// <reference types="vite/client" />

import { Badge, Card, Group, Progress, ScrollAreaAutosize, Stack, Text, Title } from "@mantine/core";
import { IconActivity, IconHourglassHigh, IconLaurelWreath } from "@tabler/icons-react";
import { CSSProperties, ReactNode } from "react";

import { Player, ScoreBase, useGame } from "../GameProvider";
import classes from "./Leaderboard.module.css";

export interface LeaderboardProgress {
	value: number;
	label: string;
}

export interface LeaderboardProps<Score extends ScoreBase> {
	title?: string;
	sortOrder?: "asc" | "desc";
	scoreLabel?: string;
	accentColor?: string;
	getProgress?: (player: Player<Score>) => LeaderboardProgress | null;
	renderDetails?: (player: Player<Score>) => ReactNode;
}

export const Leaderboard = <Score extends ScoreBase>({
	title = "Spielstand",
	sortOrder = "desc",
	scoreLabel = "Punkte",
	accentColor = "blue",
	getProgress,
	renderDetails,
}: LeaderboardProps<Score>) => {
	const { players, currentPlayerId, finished } = useGame<Score>();

	return (
		<ScrollAreaAutosize mah="80vh" role="region" aria-label={title}>
			<Stack gap="sm" mx="md">
				<Title order={3}>{title}</Title>
				{players.length === 0 && <Text size="sm">Noch keine Spieler in der Rangliste.</Text>}
				<Stack role="list" aria-label={`${title} nach Punkten`} gap="sm">
					{[...players]
						.sort((a, b) => {
							const scoreDifference = sortOrder === "asc" ? a.score.total - b.score.total : b.score.total - a.score.total;
							return scoreDifference || a.order - b.order;
						})
						.map((player, index) => {
							const active = currentPlayerId === player.id && !finished;
							const progress = getProgress?.(player) ?? null;

							return (
								<Card
									key={player.id}
									role="listitem"
									withBorder
									p="md"
									className={classes.playerCard}
									style={{ "--leaderboard-accent": `var(--mantine-color-${accentColor}-filled)` } as CSSProperties}
								>
									<Stack gap="xs">
										<Group justify="space-between" align="flex-start" wrap="nowrap">
											<Group wrap="nowrap" align="flex-start" gap="sm">
												<Badge color={accentColor} variant={index === 0 ? "filled" : "default"} size="lg">
													{index + 1}
												</Badge>
												<Stack gap={4}>
													<Text fw={600}>{player.name}</Text>
													{active && (
														<Badge color={accentColor} leftSection={<IconActivity size={12} />}>
															Am Zug
														</Badge>
													)}
													{!active && !player.score.finished && (
														<Badge variant="default" leftSection={<IconHourglassHigh size={12} />}>
															Offen
														</Badge>
													)}
													{player.score.finished && (
														<Badge variant="default" leftSection={<IconLaurelWreath size={12} />}>
															Fertig
														</Badge>
													)}
												</Stack>
											</Group>
											<Text fw={700} size="lg" className={classes.score}>
												{player.score.total} {scoreLabel}
											</Text>
										</Group>

										{progress && (
											<Stack gap={4}>
												<Progress
													value={Math.max(0, Math.min(progress.value, 100))}
													color={accentColor}
													aria-label={progress.label}
												/>
												<Text size="sm">{progress.label}</Text>
											</Stack>
										)}
										{renderDetails?.(player)}
									</Stack>
								</Card>
							);
						})}
				</Stack>
			</Stack>
		</ScrollAreaAutosize>
	);
};
