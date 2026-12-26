import { Center, Loader, Stack, Text } from "@mantine/core";

export const PageLoading = () => (
	<Center mih="50vh" role="status" aria-live="polite">
		<Stack align="center" gap="sm">
			<Loader aria-label="Spiel wird geladen" />
			<Text size="sm">Spiel wird geladen …</Text>
		</Stack>
	</Center>
);
