/// <reference types="vite/client" />

import { closestCenter, DndContext, DragEndEvent, KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ActionIcon, Button, Card, Divider, Group, Stack, Text, TextInput, Title } from "@mantine/core";
import { UseFormReturnType } from "@mantine/form";
import { IconGripVertical, IconPlus, IconUser, IconX } from "@tabler/icons-react";
import { SyntheticEvent, useState } from "react";

import { getPlayerNameError, usePlayer } from "../../components/PlayerProvider";
import { Player, ScoreBase } from "../GameProvider";
import classes from "./ChoosePlayers.module.css";

export interface ChoosePlayersValues<Score extends ScoreBase> {
	players: Omit<Player<Score>, "order" | "originalOrder">[];
}

interface ChoosePlayersProps<Score extends ScoreBase> {
	defaultScore: Score;
	form: UseFormReturnType<ChoosePlayersValues<Score>, ChoosePlayersValues<Score>, undefined>;
}

export const ChoosePlayers = <Score extends ScoreBase>({ form, defaultScore }: ChoosePlayersProps<Score>) => {
	const { players, addPlayer, removePlayer } = usePlayer();
	const [newPlayerName, setNewPlayerName] = useState("");
	const [newPlayerError, setNewPlayerError] = useState<string | null>(null);

	const handleDeletePlayer = (e: SyntheticEvent, id: string) => {
		e.preventDefault();
		e.stopPropagation();
		const selectedIndex = form.getValues().players.findIndex((player) => player.id === id);
		if (selectedIndex !== -1) {
			form.removeListItem("players", selectedIndex);
		}
		removePlayer(id);
	};

	const handleDeselectPlayer = (e: SyntheticEvent, id: number) => {
		e.preventDefault();
		e.stopPropagation();
		form.removeListItem("players", id);
	};

	const sensors = useSensors(useSensor(PointerSensor), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

	const handleDragEnd = (event: DragEndEvent) => {
		const { active, over } = event;
		if (over && active.id !== over.id) {
			const players = form.getValues().players;
			const oldIndex = players.findIndex((e) => e.id === active.id);
			const newIndex = players.findIndex((e) => e.id === over.id);
			form.setFieldValue("players", arrayMove(players, oldIndex, newIndex));
		}
	};

	const handleCreatePlayer = () => {
		const name = newPlayerName.trim();
		const error = getPlayerNameError(name, players);
		if (error) {
			setNewPlayerError(error);
			return;
		}

		if (!addPlayer(name)) {
			setNewPlayerError("Dieser Spielername ist bereits vorhanden.");
			return;
		}
		setNewPlayerError(null);
		setNewPlayerName("");
	};

	return (
		<>
			<Stack>
				<Title order={3} ta="center">
					ausgewählte Spieler
				</Title>
				<DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
					<SortableContext items={form.getValues().players.map((p) => p.id)} strategy={verticalListSortingStrategy}>
						<Stack role="list" aria-label="Ausgewählte Spieler">
							{form.getValues().players.map((p, index) => (
								<SortableItem<Score> key={p.id} handleDeselectPlayer={handleDeselectPlayer} index={index} player={p} />
							))}
						</Stack>
					</SortableContext>
				</DndContext>
				{form.getValues().players.length === 0 && <Text ta="center">bisher keine Spieler ausgewählt</Text>}
			</Stack>
			<Divider />
			<Stack>
				<Title order={3} ta="center">
					verfügbare Spieler
				</Title>
				<Stack role="list" aria-label="Verfügbare Spieler">
					{players.map((p) => {
						const isSelected = form.getValues().players.some((selected) => selected.id === p.id);
						return (
							<Group key={p.id} role="listitem" wrap="nowrap">
								<Button
									type="button"
									variant={isSelected ? "filled" : "default"}
									color={isSelected ? "cyan" : undefined}
									leftSection={<IconUser />}
									justify="space-between"
									className={classes.playerButton}
									disabled={isSelected}
									aria-pressed={isSelected}
									onClick={() => form.insertListItem("players", { ...p, score: structuredClone(defaultScore) })}
								>
									{p.name}
								</Button>
								<ActionIcon
									type="button"
									aria-label={`${p.name} löschen`}
									variant="default"
									onClick={(e) => handleDeletePlayer(e, p.id)}
								>
									<IconX size={16} />
								</ActionIcon>
							</Group>
						);
					})}
				</Stack>
				{players.length === 0 && <Text ta="center">bisher keine Spieler angelegt</Text>}
				<Group align="flex-end" grow>
					<TextInput
						label="Neuen Spieler anlegen"
						placeholder="Name"
						value={newPlayerName}
						error={newPlayerError}
						onChange={(event) => {
							setNewPlayerName(event.currentTarget.value);
							setNewPlayerError(null);
						}}
						onKeyDown={(event) => {
							if (event.key === "Enter") {
								event.preventDefault();
								handleCreatePlayer();
							}
						}}
					/>
					<Button type="button" variant="default" leftSection={<IconPlus />} onClick={handleCreatePlayer}>
						Anlegen
					</Button>
				</Group>
			</Stack>
		</>
	);
};

interface SortableItemProps<Score extends ScoreBase> {
	player: Omit<Player<Score>, "order" | "originalOrder">;
	index: number;
	handleDeselectPlayer: (e: SyntheticEvent, id: number) => void;
}

const SortableItem = <Score extends ScoreBase>({ player, index, handleDeselectPlayer }: SortableItemProps<Score>) => {
	const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: player.id });
	const style = {
		transform: CSS.Transform.toString(transform),
		transition,
	};

	return (
		<Card ref={setNodeRef} role="listitem" withBorder p="xs" style={style}>
			<Group justify="space-between" wrap="nowrap">
				<ActionIcon
					type="button"
					{...attributes}
					{...listeners}
					className={isDragging ? classes.dragging : classes.dragHandle}
					aria-label={`Reihenfolge von ${player.name} ändern`}
					variant="default"
				>
					<IconGripVertical size={18} />
				</ActionIcon>
				<Group gap="xs" wrap="nowrap">
					<IconUser size={18} />
					<Text>{player.name}</Text>
				</Group>
				<ActionIcon type="button" aria-label={`${player.name} abwählen`} variant="default" onClick={(e) => handleDeselectPlayer(e, index)}>
					<IconX size={16} />
				</ActionIcon>
			</Group>
		</Card>
	);
};
