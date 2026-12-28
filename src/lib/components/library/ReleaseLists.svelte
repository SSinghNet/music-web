<script lang="ts">
	import { resolve } from '$app/paths';
	import { ApiError } from '#lib/api/errors.ts';
	import {
		addListItem,
		createList,
		listMyLists,
		removeListItem,
		type List,
		type MyList
	} from '#lib/api/library.ts';
	import { ActionButton, ActionForm, Loaded } from '#lib/components/shared/index.ts';
	import {
		Cluster,
		Collection,
		Combobox,
		Heading,
		Message,
		Stack,
		TextField
	} from '#lib/components/ui/index.ts';
	import { Resource } from '#lib/state/resource.svelte.ts';
	import { neighbours, restoreFocus } from './focus.ts';

	let { releaseId }: { releaseId: string } = $props();

	const lists = new Resource(() => listMyLists(releaseId));
	const holding = $derived(lists.value?.filter(({ itemId }) => itemId !== '') ?? []);
	const others = $derived(lists.value?.filter(({ itemId }) => itemId === '') ?? []);

	let region = $state<HTMLElement>();
	let chosen = $state('');
	let name = $state('');
	let message = $state('');

	function setItem(listId: string, itemId: string) {
		lists.value = lists.value?.map((mine) =>
			mine.list.id === listId ? { ...mine, itemId } : mine
		);
	}

	async function add() {
		message = '';
		const list = await chosenList();
		try {
			const item = await addListItem(list.id, releaseId);
			setItem(list.id, item.id);
			message = `Added to ${list.name}.`;
			chosen = '';
		} catch (error) {
			if (error instanceof ApiError && error.status === 409) {
				await lists.load();
				chosen = '';
			}
			throw error;
		}
	}

	async function chosenList(): Promise<List> {
		const existing = others.find(({ list }) => list.id === chosen);
		if (existing) return existing.list;
		const created = await createList(name, '');
		lists.value = [{ list: created, itemId: '' }, ...(lists.value ?? [])];
		chosen = created.id;
		name = '';
		return created;
	}

	async function remove({ list, itemId }: MyList) {
		message = '';
		const next = neighbours(
			holding.map((mine) => ({ id: mine.itemId })),
			itemId
		);
		await removeListItem(list.id, itemId);
		setItem(list.id, '');
		message = `Removed from ${list.name}.`;
		await restoreFocus(next, region);
	}
</script>

<section bind:this={region} tabindex="-1" aria-label="Your lists">
	<Heading level={3}>Your lists</Heading>
	<Loaded resource={lists}>
		{#snippet children()}
			<Stack>
				{#if holding.length > 0}
					<p>This release is in:</p>
					<Collection
						items={holding}
						key={({ list }) => list.id}
						label="Your lists with this release"
					>
						{#snippet item(mine)}
							<div id={mine.itemId}>
								<Cluster>
									<a href={resolve('/lists/[id]', { id: mine.list.id })}>{mine.list.name}</a>
									<ActionButton label="Remove from {mine.list.name}" action={() => remove(mine)}>
										Remove
									</ActionButton>
								</Cluster>
							</div>
						{/snippet}
					</Collection>
				{/if}
				<ActionForm label="Add to a list" submitLabel="Add" action={add} fields={{ name: 'Name' }}>
					<Combobox
						label="List"
						name="list"
						options={[
							{ value: '', label: 'New list' },
							...others.map(({ list }) => ({ value: list.id, label: list.name }))
						]}
						bind:value={chosen}
					/>
					{#if chosen === ''}
						<TextField label="Name" name="name" required bind:value={name} />
					{/if}
				</ActionForm>
				{#if message}<Message>{message}</Message>{/if}
			</Stack>
		{/snippet}
	</Loaded>
</section>
