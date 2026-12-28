<script lang="ts">
	import { untrack } from 'svelte';
	import { createList, listUserLists } from '#lib/api/library.ts';
	import { ActionForm, PagedCollection } from '#lib/components/shared/index.ts';
	import { Heading, Stack, TextArea, TextField } from '#lib/components/ui/index.ts';
	import { keep } from '#lib/state/kept.ts';
	import { session } from '#lib/state/session.svelte.ts';
	import ListCard from './ListCard.svelte';
	import { ReloadablePager } from './reloadable-pager.svelte.ts';

	let { userId, oncreate }: { userId: string; oncreate?: () => Promise<void> } = $props();

	const lists = keep(
		untrack(() => `user lists ${userId}`),
		() => new ReloadablePager((token, size) => listUserLists(userId, token, size))
	);

	let name = $state('');
	let description = $state('');

	async function create() {
		await createList(name, description);
		name = '';
		description = '';
		await Promise.all([lists.reload(), oncreate?.()]);
	}
</script>

<Stack>
	{#if session.profile?.id === userId}
		<section>
			<Heading level={3}>New list</Heading>
			<ActionForm
				label="New list"
				submitLabel="Create list"
				doneMessage="List created."
				action={create}
				fields={{ name: 'Name', description: 'Description' }}
			>
				<TextField label="Name" name="name" required bind:value={name} />
				<TextArea label="Description (optional)" name="description" bind:value={description} />
			</ActionForm>
		</section>
	{/if}
	<PagedCollection pager={lists} label="Lists">
		{#snippet item(list)}<ListCard {list} owned />{/snippet}
	</PagedCollection>
</Stack>
