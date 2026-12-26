// The servers the discord-manage skill saves for the Servers page: one row per server in this Graft's `servers` collection,
// key = the server id, read as untrusted data. Erasable TypeScript only: node reads it as it is, and `afe check` compiles it.

export type Channel = { name: string; type: string };
export type Category = { name: string; channels: Channel[] };
export type Role = { name: string; color: string | null; members: number | null };
/** What a row's value holds: the server as the assistant last read it. */
export type Snapshot = {
	name: string;
	members: number | null;
	categories: Category[];
	roles: Role[];
	/** What the user has to do by hand in Discord. */
	todo: string[];
};
export type Server = Snapshot & { key: string; updatedAt: string };

/** `afe.data.list` on the collection: a page of rows in key order, and the cursor of the next page (null at the end). */
export type Page = (cursor?: string) => Promise<{
	rows: { key: string; value: unknown; updatedAt: string }[];
	cursor: string | null;
}>;

const HEX = /^#[0-9a-f]{6}$/i;

function object(value: unknown): Record<string, unknown> | null {
	return typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

/** A non-empty text, trimmed. */
const text = (value: unknown): string | null => (typeof value === 'string' && value.trim() ? value.trim() : null);

/** A count: a number that is not negative. */
const count = (value: unknown): number | null =>
	typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null;

/** The entries of a list that are objects with a name, each read by `keep`. */
function named<T>(value: unknown, keep: (entry: Record<string, unknown>, name: string) => T): T[] {
	if (!Array.isArray(value)) return [];
	return value.flatMap((entry) => {
		const item = object(entry);
		const name = text(item?.name);
		return item && name ? [keep(item, name)] : [];
	});
}

/** The server a row's value describes, or null when the value is not one. What is not well formed is left out. */
export function parseServer(value: unknown): Snapshot | null {
	const root = object(value);
	const name = text(root?.name);
	if (!root || !name) return null;
	return {
		name,
		members: count(root.members),
		categories: named(root.categories, (category, categoryName) => ({
			name: categoryName,
			channels: named(category.channels, (channel, channelName) => ({ name: channelName, type: text(channel.type) ?? 'text' }))
		})),
		roles: named(root.roles, (role, roleName) => {
			const color = text(role.color);
			return { name: roleName, color: color && HEX.test(color) ? color : null, members: count(role.members) };
		}),
		todo: Array.isArray(root.todo) ? root.todo.flatMap((entry) => text(entry) ?? []) : []
	};
}

/** The servers of the collection: every page, in key order. A row that holds no snapshot is left out. */
export async function loadServers(page: Page): Promise<Server[]> {
	const servers: Server[] = [];
	let cursor: string | undefined;
	do {
		const next = await page(cursor);
		for (const row of next.rows) {
			const snapshot = parseServer(row.value);
			if (snapshot) servers.push({ ...snapshot, key: row.key, updatedAt: row.updatedAt });
		}
		cursor = next.cursor ?? undefined;
	} while (cursor);
	return servers;
}
