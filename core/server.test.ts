// node --test core/  (Node 23.6+ reads the TypeScript as it is)
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadServers, parseServer } from './server.ts';

const complete = JSON.stringify({
	name: '  My community ',
	id: '123456789012345678',
	updatedAt: '2026-12-26T10:00:00.000Z',
	members: 42,
	categories: [{ name: 'Welcome', channels: [{ name: 'rules', type: 'text' }, { name: 'Voice', type: 'voice' }] }],
	roles: [{ name: 'Moderator', color: '#3498DB', members: 3 }],
	todo: ['Turn on Community in Server Settings']
});

test('a complete snapshot is read whole', () => {
	assert.deepEqual(parseServer('my-community', complete), {
		slug: 'my-community',
		name: 'My community',
		id: '123456789012345678',
		updatedAt: '2026-12-26T10:00:00.000Z',
		members: 42,
		categories: [{ name: 'Welcome', channels: [{ name: 'rules', type: 'text' }, { name: 'Voice', type: 'voice' }] }],
		roles: [{ name: 'Moderator', color: '#3498DB', members: 3 }],
		todo: ['Turn on Community in Server Settings']
	});
});

test('what is not a snapshot is refused', () => {
	for (const source of ['', 'not json', '[]', '"text"', '42', 'null', '{}', '{"name": "  "}', '{"name": 7}'])
		assert.equal(parseServer('x', source), null, source);
});

test('only what is well formed is kept', () => {
	const server = parseServer(
		'x',
		JSON.stringify({
			name: 'S',
			id: 123,
			updatedAt: 'yesterday',
			members: 'many',
			categories: [
				{ name: 'Ok', channels: [{ name: 'general' }, { name: '' }, 7, null, { type: 'text' }] },
				{ channels: [] },
				'text',
				{ name: 'Empty', channels: 'general' }
			],
			roles: [{ name: 'A', color: 'red; background: url(https://x)', members: -1 }, { color: '#fff' }, 3],
			todo: ['Do it', '', 5, { text: 'no' }]
		})
	);
	assert.deepEqual(server, {
		slug: 'x',
		name: 'S',
		id: '123',
		updatedAt: null,
		members: null,
		categories: [
			{ name: 'Ok', channels: [{ name: 'general', type: 'text' }] },
			{ name: 'Empty', channels: [] }
		],
		roles: [{ name: 'A', color: null, members: null }],
		todo: ['Do it']
	});
});

test('a role colour is kept only as #rrggbb', () => {
	const roles = (color: unknown) => parseServer('x', JSON.stringify({ name: 'S', roles: [{ name: 'R', color }] }))?.roles;
	assert.deepEqual(roles('#a1b2c3'), [{ name: 'R', color: '#a1b2c3', members: null }]);
	for (const color of ['#abc', '3498db', '#12345g', 'var(--x)', '#1234567'])
		assert.deepEqual(roles(color), [{ name: 'R', color: null, members: null }], String(color));
});

test('the servers of a folder are its sub-folders that hold a readable snapshot', async () => {
	const folders: Record<string, { name: string; kind: string }[]> = {
		'': [
			{ name: 'notes', kind: 'folder' },
			{ name: '.hidden', kind: 'folder' },
			{ name: 'zeta', kind: 'folder' },
			{ name: 'alpha', kind: 'folder' },
			{ name: 'broken', kind: 'folder' },
			{ name: 'server.json', kind: 'file' }
		]
	};
	const files: Record<string, string> = {
		'zeta/server.json': JSON.stringify({ name: 'Zeta' }),
		'alpha/server.json': complete,
		'broken/server.json': '{'
	};
	const { servers, truncated } = await loadServers(
		async (path) => {
			if (!(path in folders)) throw Object.assign(new Error('gone'), { status: 404 });
			return folders[path];
		},
		async (path) => {
			if (!(path in files)) throw Object.assign(new Error('gone'), { status: 404 });
			return files[path];
		}
	);
	assert.equal(truncated, false);
	assert.deepEqual(
		servers.map((s) => [s.slug, s.name]),
		[
			['alpha', 'My community'],
			['zeta', 'Zeta']
		]
	);
});

test('at most 100 folders are looked into, and the caller is told when there are more', async () => {
	const folders = Array.from({ length: 101 }, (_, i) => ({ name: `f${String(i + 1).padStart(3, '0')}`, kind: 'folder' }));
	const read: string[] = [];
	const { servers, truncated } = await loadServers(
		async () => folders,
		async (path) => {
			read.push(path);
			return JSON.stringify({ name: path.split('/')[0] });
		}
	);
	assert.equal(truncated, true);
	assert.equal(read.length, 100);
	assert.deepEqual(
		servers.map((s) => s.slug),
		folders.slice(0, 100).map((f) => f.name)
	);
});
