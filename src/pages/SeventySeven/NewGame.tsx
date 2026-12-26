import { Alert, Button, Group, Stack, Text } from "@mantine/core";
import { useForm } from "@mantine/form";
import { ContextModalProps } from "@mantine/modals";
import { IconDeviceFloppy } from "@tabler/icons-react";

import { ChoosePlayers, ChoosePlayersValues } from "../../components/ChoosePlayers";
import { useGame } from "../../components/GameProvider";
import { Score, ScoreDefault } from "./score";

type Form = ChoosePlayersValues<Score>;

export const NewGame = ({ context, id }: ContextModalProps) => {
	const { addPlayer } = useGame<Score>();
	const form = useForm<Form>({
		mode: "controlled",
		initialValues: { players: [] },
	});

	const handleSubmit = (values: Form) => {
		if (values.players.length < 2) {
			form.setFieldError("players", "Wähle mindestens zwei Spieler aus.");
			return;
		}

		form.setErrors({});
		values.players.forEach((player) => addPlayer({ ...player }));
		context.closeModal(id);
	};

	return (
		<Stack renderRoot={(props) => <form {...props} onSubmit={form.onSubmit(handleSubmit)} />}>
			<Text size="sm">
				Rundenpunkte werden addiert. Sobald jemand 77 Punkte erreicht, wird die Runde noch zu Ende gespielt; danach verliert der höchste
				Gesamtpunktestand. Wenn es weitergeht, beginnt der Spieler mit dem höchsten Gesamtpunktestand die nächste Runde. Bei Gleichstand wird
				unter den punktgleichen Spielern ausgewürfelt und der Startspieler auf der Punktekarte ausgewählt. Die Spielerreihenfolge bleibt
				gleich.
			</Text>
			<ChoosePlayers defaultScore={ScoreDefault} form={form} />
			{form.errors.players && <Alert color="red">{form.errors.players}</Alert>}
			<Group justify="space-between">
				<Button type="submit" leftSection={<IconDeviceFloppy />}>
					Spiel starten
				</Button>
			</Group>
		</Stack>
	);
};
