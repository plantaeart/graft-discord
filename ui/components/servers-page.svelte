<script lang="ts">
	// The Discord servers the assistant manages: the rows it saves in this Graft's `servers` collection, one per server.
	import { BaseAlert, BaseButton, BaseCard, BaseSelect, BaseSpinner, type AfeContext } from '$afe';
	import { untrack } from 'svelte';
	import { loadServers, type Server } from '../../core/server.ts';

	let { afe }: { props?: Record<string, unknown>; afe: AfeContext } = $props();

	let servers = $state<Server[] | null>(null);
	let chosen = $state('');
	let failure = $state('');

	// Grows when a reply ends, which is when the assistant may have saved a server again.
	let ended = $state(0);
	$effect(() => {
		const reaction = afe.mascot().reaction;
		if (reaction && reaction.trigger !== 'working') ended = reaction.seq;
	});

	async function load() {
		try {
			servers = await loadServers((cursor) => afe.data.list('servers', { cursor }));
			failure = '';
		} catch (err) {
			failure = err instanceof Error ? err.message : String(err);
		}
	}
	$effect(() => {
		void ended;
		untrack(() => void load());
	});

	const server = $derived(servers?.find((s) => s.key === chosen) ?? servers?.[0]);
</script>

<div class="page">
	{#if failure}
		<BaseAlert tone="danger">{failure}</BaseAlert>
	{/if}
	{#if servers === null}
		{#if !failure}
			<p class="muted"><BaseSpinner /> {afe.t('discord.servers.loading')}</p>
		{/if}
	{:else if !servers.length}
		<BaseAlert tone="info">{afe.t('discord.servers.empty')}</BaseAlert>
		<div>
			<BaseButton
				variant="primary"
				icon="plug"
				onclick={() =>
					void afe.confirmSend(
						'I want to connect my Discord server. Use the discord-setup skill and guide me one step at a time.',
						{
							note: 'discord connect; if this chat has no Discord tools or no discord-setup skill, tell the user to load Graft Discord in it (Toolbox, Grafts) and stop'
						}
					)}
			>
				{afe.t('discord.servers.connect')}
			</BaseButton>
		</div>
	{:else if server}
		{#if servers.length > 1}
			<div class="bar">
				<BaseSelect
					label={afe.t('discord.servers.server')}
					hideLabel
					options={servers.map((s) => ({ value: s.key, label: s.name }))}
					bind:value={() => server.key, (v) => (chosen = v)}
				/>
			</div>
		{/if}
		<BaseCard>
			<div class="server">
				<h3>{server.name}</h3>
				<p class="muted">
					{#if server.members !== null}{afe.t('discord.servers.members', { count: server.members })} · {/if}
					{afe.t('discord.servers.updated', { date: new Date(server.updatedAt).toLocaleString(afe.locale()) })}
				</p>
				<div class="bar">
					<BaseButton
						icon="refresh-cw"
						onclick={() =>
							void afe.confirmSend(`Refresh the snapshot of my Discord server "${server.name}".`, {
								note: `discord snapshot, server id ${server.key}`
							})}
					>
						{afe.t('discord.servers.refresh')}
					</BaseButton>
					<BaseButton
						icon="shield"
						onclick={() =>
							void afe.confirmSend(
								`Audit the permissions of my Discord server "${server.name}" with the discord-manage skill and tell me what is risky.`,
								{ note: `discord audit, server id ${server.key}` }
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
