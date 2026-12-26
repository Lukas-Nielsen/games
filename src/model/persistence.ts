export const STORAGE_SCHEMA_VERSION = 1;

interface VersionedStorage<T> {
	__schemaVersion: number;
	data: T;
}

export const serializeVersioned = <T>(data: T): string =>
	JSON.stringify({ __schemaVersion: STORAGE_SCHEMA_VERSION, data } satisfies VersionedStorage<T>);

export const deserializeVersioned = <T>(
	serialized: string | undefined,
	fallback: T,
	isValid: (value: unknown) => value is T,
	migrateLegacy?: (value: unknown) => T | null,
): T => {
	if (typeof serialized !== "string") return fallback;
	try {
		const parsed: unknown = JSON.parse(serialized);
		if (isRecord(parsed) && "__schemaVersion" in parsed) {
			return parsed.__schemaVersion === STORAGE_SCHEMA_VERSION && isValid(parsed.data) ? parsed.data : fallback;
		}

		const migrated = migrateLegacy?.(parsed);
		if (migrated !== undefined && migrated !== null && isValid(migrated)) {
			return migrated;
		}

		return isValid(parsed) ? parsed : fallback;
	} catch {
		return fallback;
	}
};

export const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
