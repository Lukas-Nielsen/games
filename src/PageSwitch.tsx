import { Alert, Button, Container, Stack, Text } from "@mantine/core";
import { Component, ComponentType, lazy, LazyExoticComponent, ReactNode, Suspense } from "react";
import { useParams } from "react-router";

import { PageLoading } from "./components/PageLoading";

const pageMap: Record<string, LazyExoticComponent<ComponentType>> = {
	kniffel: lazy(() => import("./pages/Kniffel")),
	"kniffel-extreme": lazy(() => import("./pages/KniffelExtreme")),
	wizard: lazy(() => import("./pages/Wizard")),
	"uno-zero": lazy(() => import("./pages/UnoZero")),
	"uno-flip": lazy(() => import("./pages/UnoFlip")),
	"flip-7": lazy(() => import("./pages/Flip7")),
	"77": lazy(() => import("./pages/SeventySeven")),
	skyjo: lazy(() => import("./pages/Skyjo")),
};

export const GameNotFound = () => (
	<Container size="md" py="xl">
		<Alert title="Spiel nicht gefunden" color="yellow">
			Die angeforderte Spielseite existiert nicht. Öffne die Spieleübersicht und wähle ein verfügbares Spiel.
		</Alert>
	</Container>
);

class PageLoadErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
	state = { hasError: false };

	static getDerivedStateFromError() {
		return { hasError: true };
	}

	render() {
		if (this.state.hasError) {
			return (
				<Container size="md" py="xl">
					<Alert title="Spiel konnte nicht geladen werden" color="red">
						<Stack gap="sm">
							<Text>Prüfe deine Verbindung und lade die Seite erneut.</Text>
							<Button onClick={() => window.location.reload()}>Seite neu laden</Button>
						</Stack>
					</Alert>
				</Container>
			);
		}

		return this.props.children;
	}
}

export const PageSwitch = () => {
	const { game } = useParams<{ game?: string }>();
	const Component = game ? pageMap[game] : undefined;

	if (!Component) return <GameNotFound />;

	return (
		<PageLoadErrorBoundary key={game}>
			<Suspense fallback={<PageLoading />}>
				<Component />
			</Suspense>
		</PageLoadErrorBoundary>
	);
};

export default PageSwitch;
