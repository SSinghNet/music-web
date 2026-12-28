<script lang="ts">
	import { SvelteSet } from 'svelte/reactivity';
	import { dismissPendingItems, type PendingItem } from '#lib/api/admin-pending.ts';
	import { restoreFocus } from '#lib/components/library/focus.ts';
	import type { ReloadablePager } from '#lib/components/library/index.ts';
	import { ActionButton, PagedCollection } from '#lib/components/shared/index.ts';
	import { Button, Checkbox, Cluster, Heading, Message, Stack } from '#lib/components/ui/index.ts';
	import { isOpen, pendingTitle } from './pending.ts';
	import PendingCard from './PendingCard.svelte';

	let { items }: { items: ReloadablePager<PendingItem> } = $props();

	const marked = new SvelteSet<string>();
	const open = $derived(items.items.filter(isOpen).map(({ id }) => id));
	const chosen = $derived(open.filter((id) => marked.has(id)));

	const uid = $props.id();

	let dismissed = $state<number>();
	let region = $state<HTMLElement>();

	function mark(id: string, on: boolean) {
		if (on) marked.add(id);
		else marked.delete(id);
	}

	async function chooseNone() {
		marked.clear();
		await restoreFocus([uid]);
	}

	async function dismissChosen() {
		dismissed = undefined;
		try {
			dismissed = await dismissPendingItems(chosen);
			marked.clear();
		} finally {
			await items.reload();
			await restoreFocus([], region);
		}
	}
</script>

<section bind:this={region} tabindex="-1" aria-label="Items">
	<Heading level={2}>Items</Heading>
	<Stack>
		{#if open.length > 0}
			<Cluster>
				<Button id={uid} onclick={() => open.forEach((id) => marked.add(id))}>
					Choose all shown
				</Button>
				<Button disabled={chosen.length === 0} onclick={chooseNone}>Choose none</Button>
				<ActionButton
					disabled={chosen.length === 0}
					question="Dismiss the chosen items ({chosen.length})? You can restore them later."
					action={dismissChosen}
				>
					Dismiss chosen ({chosen.length})
				</ActionButton>
			</Cluster>
		{/if}
		<Message>{dismissed === undefined ? '' : `Items dismissed: ${dismissed}`}</Message>
		<PagedCollection pager={items} label="Pending items">
			{#snippet item(entry)}
				{#if isOpen(entry)}
					<Checkbox
						label="Choose {pendingTitle(entry)}"
						name="chosen"
						value={entry.id}
						bind:checked={() => marked.has(entry.id), (on) => mark(entry.id, on)}
					/>
				{/if}
				<PendingCard item={entry} onchange={items.reload} />
			{/snippet}
		</PagedCollection>
	</Stack>
</section>
