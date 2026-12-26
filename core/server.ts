// The snapshot the discord-manage skill writes for each server it manages (`<slug>/server.json` in the folder the chat
// works in), read as untrusted data. Erasable TypeScript only: node reads it as it is, and `afe check` compiles it.

export type Channel = { name: string; type: string };
export type Category = { name: string; channels: Channel[] };
export type Role = { name: string; color: string | null; members: number | null };
export type Server = {
	slug: string;
	name: string;
	id: string | null;
	/** An ISO date, when the snapshot holds one that is a date. */
	updatedAt: string | null;
	members: number | null;
	categories: Category[];
	roles: Role[];
	/** What the user has to do by hand in Discord. */
	todo: string[];
};

/** One entry of `afe.files.list`. */
export type List = (path: string) => Promise<{ name: string; kind: string }[]>;
/** `afe.files.read` on a root: the text of a file. */
export type Read = (path: string) => Promise<string>;

const SNAPSHOT = 'server.json';
/** How many sub-folders are looked into for a snapshot; more than that is left out and reported. */
const MAX_FOLDERS = 100;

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

/** The server a snapshot describes, or null when the text is not one. What is not well formed is left out. */
export function parseServer(slug: string, source: string): Server | null {
	let data: unknown;
	try {
		data = JSON.parse(source);
	} catch {
		return null;
	}
	const root = object(data);
	const name = text(root?.name);
	if (!root || !name) return null;
	const id = typeof root.id === 'number' ? String(root.id) : text(root.id);
	const updatedAt = text(root.updatedAt);
	const todo = Array.isArray(root.todo) ? root.todo.flatMap((entry) => text(entry) ?? []) : [];
	return {
		slug,
		name,
		id,
		updatedAt: updatedAt && !Number.isNaN(Date.parse(updatedAt)) ? updatedAt : null,
		members: count(root.members),
		categories: named(root.categories, (category, categoryName) => ({
			name: categoryName,
			channels: named(category.channels, (channel, channelName) => ({ name: channelName, type: text(channel.type) ?? 'text' }))
		})),
		roles: named(root.roles, (role, roleName) => {
			const color = text(role.color);
			return { name: roleName, color: color && HEX.test(color) ? color : null, members: count(role.members) };
		}),
		todo
	};
}

/**
 * The servers of a folder: its sub-folders that hold a `server.json` this reads, by folder name. `truncated` when the
 * folder has more sub-folders than are looked into, so a server in them is not shown.
 */
export async function loadServers(list: List, read: Read): Promise<{ servers: Server[]; truncated: boolean }> {
	const entries = await list('');
	const folders = entries
		.filter((entry) => entry.kind === 'folder' && !entry.name.startsWith('.'))
		.map((entry) => entry.name)
		.sort();
	const servers = await Promise.all(
		folders.slice(0, MAX_FOLDERS).map(async (slug) => {
			try {
				return parseServer(slug, await read(`${slug}/${SNAPSHOT}`));
			} catch {
				return null; // no snapshot in this folder, or it could not be read
			}
		})
	);
	return { servers: servers.filter((server): server is Server => server !== null), truncated: folders.length > MAX_FOLDERS };
}
