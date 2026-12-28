import { ActionIcon, Button, Card, Drawer, Group, Portal, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconCards, IconDice, IconMenu2, IconSparkleHighlight } from "@tabler/icons-react";
import { Link, Outlet, useParams } from "react-router";

import { IParams } from "./model/params";

interface IGame {
	label: string;
	value: string;
	description: string;
	icon: typeof IconDice;
}

const games: IGame[] = [
	{ label: "Kniffel", value: "kniffel", icon: IconDice, description: "Klever knobeln - mit Köpfchen" },
	{ label: "Kniffel Extreme", value: "kniffel-extreme", icon: IconDice, description: "Klever knobeln - mit Köpfchen" },
	{ label: "Wizard", value: "wizard", icon: IconSparkleHighlight, description: "übe dich in der Kunst der Vorhersage!" },
	{ label: "UNO Zero", value: "uno-zero", icon: IconCards, description: "Niedrig punkten, um hoch zu gewinnen!" },
	{ label: "UNO Flip", value: "uno-flip", icon: IconCards, description: "Erreiche 500 Punkte mit den Karten deiner Gegner!" },
	{ label: "Flip 7", value: "flip-7", icon: IconCards, description: "Punkte pro Runde erfassen und 200 Punkte erreichen!" },
	{ label: "77", value: "77", icon: IconDice, description: "Rundenpunkte addieren – über 77 Punkte verliert man!" },
	{ label: "Skyjo", value: "skyjo", icon: IconCards, description: "Niedrige Kartenwerte sammeln und unter 100 Punkten bleiben!" },
];

export const Layout = () => {
	const { game: currentGame } = useParams<IParams>();

	const [opened, { open, close }] = useDisclosure(false);

	const handleClick = () => {
		close();
	};

	return (
		<>
			<Drawer position="left" size="100%" offset={8} opened={opened} onClose={close} title="Spieleübersicht">
				<nav aria-label="Spielauswahl">
					<SimpleGrid role="list" cols={{ xs: 1, sm: 2, md: 3, lg: 4, xl: 5 }}>
						{games.map((game) => (
							<div role="listitem" key={game.value}>
								<Card
									bg={currentGame === game.value ? "cyan" : "gray"}
									renderRoot={(props) => (
										<Link
											{...props}
											to={`/${game.value}`}
											onClick={handleClick}
											aria-current={currentGame === game.value ? "page" : undefined}
										/>
									)}
									h="100%"
								>
									<Group wrap="nowrap">
										<game.icon />
										<Stack gap="0.25rem">
											<Title order={3}>{game.label}</Title>
											<Text>{game.description}</Text>
										</Stack>
									</Group>
								</Card>
							</div>
						))}
					</SimpleGrid>
				</nav>
			</Drawer>
			<Group hiddenFrom="sm" justify="flex-end" px="md" pt="md">
				<Button type="button" variant="default" leftSection={<IconMenu2 size={18} />} aria-expanded={opened} onClick={open}>
					Spiele
				</Button>
			</Group>
			<Portal>
				<ActionIcon
					visibleFrom="sm"
					aria-label="Spieleübersicht öffnen"
					aria-expanded={opened}
					onClick={open}
					pos="fixed"
					bottom="3rem"
					right="3rem"
					variant="filled"
					size="xl"
				>
					<IconMenu2 size={32} />
				</ActionIcon>
			</Portal>
			<Outlet />
		</>
	);
};
