// node --test core/  (Node 23.6+ reads the TypeScript as it is)
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadServers, parseServer } from './server.ts';

const complete = {
	name: '  My community ',
	members: 42,
	categories: [{ name: 'Welcome', channels: [{ name: 'rules', type: 'text' }, { name: 'Voice', type: 'voice' }] }],
	roles: [{ name: 'Moderator', color: '#3498DB', members: 3 }],
	todo: ['Turn on Community in Server Settings']
};

test('a complete snapshot is read whole', () => {
	assert.deepEqual(parseServer(complete), {
		name: 'My community',
		members: 42,
		categories: [{ name: 'Welcome', channels: [{ name: 'rules', type: 'text' }, { name: 'Voice', type: 'voice' }] }],
		roles: [{ name: 'Moderator', color: '#3498DB', members: 3 }],
		todo: ['Turn on Community in Server Settings']
	});
});

test('what is not a snapshot is refused', () => {
	for (const value of [undefined, null, '', 'text', 42, [], {}, { name: '  ' }, { name: 7 }])
		assert.equal(parseServer(value), null, String(JSON.stringify(value)));
});

test('only what is well formed is kept', () => {
	const server = parseServer({
		name: 'S',
		members: 'many',
		categories: [
			{ name: 'Ok', channels: [{ name: 'general' }, { name: '' }, 7, null, { type: 'text' }] },
			{ channels: [] },
			'text',
			{ name: 'Empty', channels: 'general' }
		],
		roles: [{ name: 'A', color: 'red; background: url(https://x)', members: -1 }, { color: '#fff' }, 3],
		todo: ['Do it', '', 5, { text: 'no' }]
	});
	assert.deepEqual(server, {
		name: 'S',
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
	const roles = (color: unknown) => parseServer({ name: 'S', roles: [{ name: 'R', color }] })?.roles;
	assert.deepEqual(roles('#a1b2c3'), [{ name: 'R', color: '#a1b2c3', members: null }]);
	for (const color of ['#abc', '3498db', '#12345g', 'var(--x)', '#1234567'])
		assert.deepEqual(roles(color), [{ name: 'R', color: null, members: null }], String(color));
});

test('the servers of every page come in order, and a row that is not a snapshot is left out', async () => {
	const row = (key: string, value: unknown) => ({ key, value, updatedAt: '2026-12-26T10:00:00.000Z' });
	const pages = new Map([
		[undefined, { rows: Array.from({ length: 50 }, (_, i) => row(String(i), { name: `S${i}` })), cursor: '49' }],
		['49', { rows: [row('50', { name: 'Last' }), row('51', 'not a snapshot')], cursor: null }]
	]);
	const asked: (string | undefined)[] = [];
	const servers = await loadServers(async (cursor) => {
		asked.push(cursor);
		const page = pages.get(cursor);
		if (!page) throw new Error(`no page after ${cursor}`);
		return page;
	});
	assert.deepEqual(asked, [undefined, '49']);
	assert.equal(servers.length, 51);
	assert.deepEqual(servers[0], {
		key: '0',
		name: 'S0',
		updatedAt: '2026-12-26T10:00:00.000Z',
		members: null,
		categories: [],
		roles: [],
		todo: []
	});
	assert.equal(servers[50].name, 'Last');
});
