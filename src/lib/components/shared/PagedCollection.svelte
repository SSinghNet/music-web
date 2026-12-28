<script lang="ts" generics="T extends { id: string }">
	import { tick, type Snippet } from 'svelte';
	import { Button, Collection, Message, Stack, Waiting } from '#lib/components/ui/index.ts';
	import type { Pager } from '#lib/state/pager.svelte.ts';

	type Props = {
		pager: Pager<T>;
		label: string;
		item: Snippet<[T]>;
		counted?: boolean;
		rows?: boolean;
		empty?: Snippet;
	};

	let { pager, label, item, counted = true, rows = false, empty }: Props = $props();

	let list = $state<HTMLElement>();
	let asking = $state(false);

	const found = $derived(pager.items.length);

	async function load() {
		const before = found;
		asking = true;
		await pager.load();
		asking = false;
		if (pager.hasMore) return;
		await tick();
		if (document.activeElement !== document.body) return;
		const added = list?.children[before];
		if (!(added instanceof HTMLElement)) return;
		added.tabIndex = -1;
		added.focus();
	}
</script>

<Stack>
	<Message>
		{#if pager.started && found > 0 && counted}
			Showing {found} of {pager.total}
		{:else if pager.started && found === 0 && !empty}
			Nothing found.
		{/if}
	</Message>
	{#if found > 0}
		<Collection
			bind:element={list}
			items={pager.items}
			key={(entry) => entry.id}
			{item}
			{label}
			{rows}
		/>
	{:else if pager.started && empty}
		{@render empty()}
	{/if}
	<Waiting active={pager.loading} />
	{#if pager.error}<Message kind="error">{pager.error.message}</Message>{/if}
	{#if asking || pager.error || (pager.started && pager.hasMore)}
		<div>
			<Button busy={pager.loading} onclick={load}>
				{pager.error || !pager.started ? 'Try again' : 'Load more'}
			</Button>
		</div>
	{/if}
</Stack>
