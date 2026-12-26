import { Badge, Button, Group, Stack, Text, Title } from "@mantine/core";
import { modals } from "@mantine/modals";

interface GamePageHeaderProps {
	title: string;
	category: string;
	description: string;
	accentColor: string;
	hasActiveGame: boolean;
	finished: boolean;
	onNewGame: () => void;
}

export const GamePageHeader = ({ title, category, description, accentColor, hasActiveGame, finished, onNewGame }: GamePageHeaderProps) => {
	const handleNewGame = () => {
		if (!hasActiveGame || finished) {
			onNewGame();
			return;
		}

		modals.openConfirmModal({
			title: "Neues Spiel starten?",
			children: "Der aktuelle Spielstand wird beendet und ersetzt.",
			onConfirm: onNewGame,
			labels: { confirm: "Spiel ersetzen", cancel: "Abbrechen" },
		});
	};

	return (
		<Group justify="space-between" align="flex-end" gap="md">
			<Stack gap={4}>
				<Badge color={accentColor} variant="dot" w="fit-content">
					{category}
				</Badge>
				<Title>{title}</Title>
				<Text size="sm">{description}</Text>
			</Stack>
			<Button type="button" onClick={handleNewGame}>
				{hasActiveGame ? (finished ? "Noch eine Partie" : "Neues Spiel") : "Spiel starten"}
			</Button>
		</Group>
	);
};
