<script lang="ts">
	// The Discord servers the assistant manages: the snapshots it writes in the folder of the open Dev chat or in a folder the user added.
	import { BaseAlert, BaseButton, BaseCard, BaseSelect, BaseSpinner, type AfeContext } from '$afe';
	import { untrack } from 'svelte';
	import { loadServers, type Server } from '../../core/server.ts';

	let { afe }: { props?: Record<string, unknown>; afe: AfeContext } = $props();

	type Root = { id: string; label: string; folder?: string; path?: string };
	let roots = $state<Root[] | null>(null);
	let picked = $state('');
	/** What the folder `id` holds; a folder's servers never show under another folder. */
	let shown = $state<{ id: string; servers: Server[]; truncated: boolean } | null>(null);
	let chosen = $state('');
	let failure = $state('');

	// Grows when a reply ends, which is when the assistant has changed files.
	let ended = $state(0);
	$effect(() => {
		const reaction = afe.mascot().reaction;
		if (reaction && reaction.trigger !== 'working') ended = reaction.seq;
	});

	async function loadRoots() {
		try {
			const all = (await afe.files.roots()).filter((r) => r.id !== 'own');
			roots = all;
			if (!all.some((r) => r.id === picked)) picked = all[0]?.id ?? '';
			failure = '';
		} catch (err) {
			failure = err instanceof Error ? err.message : String(err);
		}
	}
	$effect(() => {
		void ended;
		untrack(() => void loadRoots());
	});

	const root = $derived(roots?.find((r) => r.id === picked));
	/** The folders by name; a name held by several folders is shown as the whole path, which tells them apart. */
	const folderOptions = $derived.by(() => {
		const names = (roots ?? []).map((r) => r.folder ?? r.label);
		return (roots ?? []).map((r, i) => ({
			value: r.id,
			label: r.path && names.filter((name) => name === names[i]).length > 1 ? r.path : names[i]
		}));
	});
	$effect(() => {
		const id = root?.id;
		if (!id) return;
		let live = true;
		untrack(() => loadServers((path) => afe.files.list(id, path), (path) => afe.files.read(id, path))).then(
			(found) => {
				if (live) shown = { id, ...found };
			},
			(err) => {
				if (!live) return;
				shown = { id, servers: [], truncated: false };
				failure = String((err as { status?: unknown } | null)?.status) === '404' ? afe.t('discord.servers.gone') : String(err);
			}
		);
		return () => (live = false);
	});
	/** Null while the picked folder is being read for the first time. */
	const servers = $derived(shown?.id === root?.id ? shown.servers : null);
	const server = $derived(servers?.find((s) => s.slug === chosen) ?? servers?.[0]);

	async function addFolder() {
		const known = new Set(roots?.map((r) => r.id));
		try {
			await afe.files.request();
		} catch (err) {
			failure = err instanceof Error ? err.message : String(err);
			return;
		}
		await loadRoots();
		picked = roots?.find((r) => !known.has(r.id))?.id ?? picked;
	}
</script>

<div class="page">
	{#if failure}
		<BaseAlert tone="danger">{failure}</BaseAlert>
	{/if}
	{#if roots === null}
		<p class="muted"><BaseSpinner /> {afe.t('discord.servers.loading')}</p>
	{:else if !roots.length}
		<BaseAlert tone="info">{afe.t('discord.servers.noFolder')}</BaseAlert>
		<div><BaseButton icon="folder-open" onclick={() => void addFolder()}>{afe.t('discord.servers.chooseFolder')}</BaseButton></div>
	{:else}
		<div class="bar">
			{#if roots.length > 1}
				<BaseSelect
					label={afe.t('discord.servers.folder')}
					hideLabel
					options={folderOptions}
					bind:value={picked}
				/>
			{/if}
			{#if servers && servers.length > 1}
				<BaseSelect
					label={afe.t('discord.servers.server')}
					hideLabel
					options={servers.map((s) => ({ value: s.slug, label: s.name }))}
					bind:value={() => server?.slug ?? '', (v) => (chosen = v)}
				/>
			{/if}
			<BaseButton icon="plus" size="sm" onclick={() => void addFolder()}>{afe.t('discord.servers.addFolder')}</BaseButton>
		</div>
		{#if servers && shown?.truncated}
			<BaseAlert tone="warning">{afe.t('discord.servers.truncated')}</BaseAlert>
		{/if}
		{#if !servers}
			<p class="muted"><BaseSpinner /> {afe.t('discord.servers.loading')}</p>
		{:else if !server}
			<BaseAlert tone="info">{afe.t('discord.servers.empty')}</BaseAlert>
			<div>
				<BaseButton
					variant="primary"
					icon="plug"
					onclick={() =>
						afe.send('I want to connect my Discord server. Use the discord-setup skill and guide me one step at a time.')}
				>
					{afe.t('discord.servers.connect')}
				</BaseButton>
			</div>
		{:else}
			<BaseCard>
				<div class="server">
					<h3>{server.name}</h3>
					<p class="muted">
						{#if server.members !== null}{afe.t('discord.servers.members', { count: server.members })} · {/if}
						{server.updatedAt
							? afe.t('discord.servers.updated', { date: new Date(server.updatedAt).toLocaleString(afe.locale()) })
							: afe.t('discord.servers.never')}
					</p>
					<div class="bar">
						<BaseButton
							icon="refresh-cw"
							onclick={() =>
								void afe.confirmSend(`Refresh the snapshot of my Discord server "${server.name}".`, {
									note: `discord snapshot, folder ${server.slug}, server id ${server.id ?? 'unknown'}`
								})}
						>
							{afe.t('discord.servers.refresh')}
						</BaseButton>
						<BaseButton
							icon="shield"
							onclick={() =>
								void afe.confirmSend(
									`Audit the permissions of my Discord server "${server.name}" with the discord-manage skill and tell me what is risky.`,
									{ note: `discord audit, folder ${server.slug}, server id ${server.id ?? 'unknown'}` }
								)}
						>
							{afe.t('discord.servers.audit')}
						</BaseButton>
					</div>
					{#if server.todo.length}
						<BaseAlert tone="warning" title={afe.t('discord.servers.todo')}>
							<ul>
								{#each server.todo as item}
									<li>{item}</li>
								{/each}
							</ul>
						</BaseAlert>
					{/if}
					<h4>{afe.t('discord.servers.channels')}</h4>
					{#each server.categories as category}
						<p class="group">{category.name}</p>
						<ul>
							{#each category.channels as channel}
								<li><span class="muted">{channel.type}</span> {channel.name}</li>
							{:else}
								<li class="muted">{afe.t('discord.servers.noChannel')}</li>
							{/each}
						</ul>
					{:else}
						<p class="muted">{afe.t('discord.servers.noChannel')}</p>
					{/each}
					<h4>{afe.t('discord.servers.roles')}</h4>
					<ul>
						{#each server.roles as role}
							<li>
								<span class="dot" style="background: {role.color ?? 'var(--afe-border)'}"></span>{role.name}
								{#if role.members !== null}<span class="muted"> · {afe.t('discord.servers.members', { count: role.members })}</span>{/if}
							</li>
						{:else}
							<li class="muted">{afe.t('discord.servers.noRole')}</li>
						{/each}
					</ul>
				</div>
			</BaseCard>
		{/if}
	{/if}
</div>

<style>
	.page,
	.server {
		display: flex;
		flex-direction: column;
		gap: var(--afe-space-3);
	}
	h3,
	h4 {
		color: var(--afe-fg);
		margin: 0;
	}
	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--afe-space-2);
	}
	.muted {
		color: var(--afe-muted);
	}
	p {
		margin: 0;
	}
	.group {
		color: var(--afe-fg);
		font-weight: 600;
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: var(--afe-space-1);
	}
	.dot {
		display: inline-block;
		width: 0.6rem;
		height: 0.6rem;
		border-radius: 50%;
		margin-inline-end: 0.4rem;
	}
</style>
