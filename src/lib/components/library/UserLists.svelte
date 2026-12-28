<script lang="ts">
	import { untrack } from 'svelte';
	import { listUserLists } from '#lib/api/library.ts';
	import { PagedCollection } from '#lib/components/shared/index.ts';
	import { Message, Stack } from '#lib/components/ui/index.ts';
	import { keep } from '#lib/state/kept.ts';
	import { session } from '#lib/state/session.svelte.ts';
	import ListCard from './ListCard.svelte';
	import ListEditor from './ListEditor.svelte';
	import { Pager } from '#lib/state/pager.svelte.ts';

	let { userId, oncreate }: { userId: string; oncreate?: () => Promise<void> } = $props();

	const lists = keep(
		untrack(() => `user lists ${userId}`),
		() => new Pager((token) => listUserLists(userId, token))
	);

	let message = $state('');
</script>

<Stack>
	{#if session.profile?.id === userId}
		<div class="new">
			<Message>{message}</Message>
			<ListEditor bind:message onsave={() => Promise.all([lists.reload(), oncreate?.()])} />
		</div>
	{/if}
	<PagedCollection pager={lists} label="Lists" counted={false}>
		{#snippet item(list)}<ListCard {list} owned />{/snippet}
		{#snippet empty()}<p class="none">No lists yet.</p>{/snippet}
	</PagedCollection>
</Stack>

<style>
	.new {
		display: flex;
		align-items: center;
		justify-content: end;
		gap: var(--space-small);
	}

	.none {
		color: var(--color-text-muted);
	}
</style>
