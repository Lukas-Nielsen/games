import { useLocalStorage } from "@mantine/hooks";
import { createContext, ReactNode, useContext } from "react";

import { generateId } from "../../model/id";
import { deserializeVersioned, isRecord, serializeVersioned } from "../../model/persistence";

export interface PlayerData {
	players: PlayerBase[];
}

export interface PlayerBase {
	id: string;
	name: string;
}

export interface GameProps {
	name: string;
}

export interface PlayerContextType extends PlayerData {
	addPlayer: (name: string) => boolean;
	removePlayer: (id: string) => void;
}

const PlayerContext = createContext<PlayerContextType | null>(null);

interface ProviderProps {
	children: ReactNode;
}

const defaultPlayerState = (): PlayerData => ({
	players: [],
});

export const getPlayerNameError = (name: string, players: readonly PlayerBase[]): string | null => {
	const normalizedName = name.trim();
	if (!normalizedName) return "Bitte gib einen Namen ein.";

	const normalizedKey = normalizedName.normalize("NFKC").toLocaleLowerCase();
	if (players.some((player) => player.name.trim().normalize("NFKC").toLocaleLowerCase() === normalizedKey)) {
		return "Dieser Spielername ist bereits vorhanden.";
	}

	return null;
};

const isPlayerData = (value: unknown): value is PlayerData => {
	if (!isRecord(value) || !Array.isArray(value.players)) return false;
	const ids = new Set<string>();
	for (const player of value.players) {
		if (!isRecord(player) || typeof player.id !== "string" || typeof player.name !== "string" || ids.has(player.id)) return false;
		ids.add(player.id);
	}
	return true;
};

const migrateLegacyPlayerData = (value: unknown): PlayerData | null => (isPlayerData(value) ? value : null);

export function PlayerProvider({ children }: ProviderProps) {
	const [playerData, setPlayerData] = useLocalStorage<PlayerData>({
		key: "players",
		defaultValue: defaultPlayerState(),
		serialize: (value) => serializeVersioned(value),
		deserialize: (value) => deserializeVersioned(value, defaultPlayerState(), isPlayerData, migrateLegacyPlayerData),
	});

	const currentData = playerData ?? defaultPlayerState();

	const addPlayer = (rawName: string): boolean => {
		const name = rawName.trim();
		if (getPlayerNameError(name, currentData.players)) return false;

		setPlayerData((prev) => {
			if (getPlayerNameError(name, prev.players)) return prev;
			return {
				players: [...prev.players, { name, id: generateId() }],
			};
		});
		return true;
	};

	const removePlayer = (id: string) => {
		setPlayerData((prev) => {
			return {
				players: prev.players.filter((p) => p.id !== id),
			};
		});
	};

	const value: PlayerContextType = {
		...currentData,
		addPlayer,
		removePlayer,
	};

	return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export const usePlayer = (): PlayerContextType => {
	const context = useContext(PlayerContext);
	if (!context) {
		throw new Error("usePlayer must be used within a PlayerProvider");
	}
	return context;
};
