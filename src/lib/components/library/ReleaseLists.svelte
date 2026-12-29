<script lang="ts">
	import Plus from '@lucide/svelte/icons/plus';
	import X from '@lucide/svelte/icons/x';
	import { untrack } from 'svelte';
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
		BlankText,
		Collection,
		Combobox,
		Dialog,
		IconButton,
		Message,
		Section,
		Stack,
		TextField
	} from '#lib/components/ui/index.ts';
	import { Resource } from '#lib/state/resource.svelte.ts';
	import { neighbours, restoreFocus } from './focus.ts';

	type Props = { releaseId: string; resource?: Resource<MyList[]> };

	let { releaseId, resource }: Props = $props();

	const uid = $props.id();

	const lists = untrack(() => resource) ?? new Resource(() => listMyLists(releaseId));
	const holding = $derived(lists.value?.filter(({ itemId }) => itemId !== '') ?? []);
	const others = $derived(lists.value?.filter(({ itemId }) => itemId === '') ?? []);

	let region = $state<HTMLElement>();
	let chosen = $state('');
	let name = $state('');
	let message = $state('');
	let adding = $state(false);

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
			adding = false;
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

<Section title="Your lists" bind:element={region}>
	{#snippet aside()}
		<IconButton
			id={uid}
			icon={Plus}
			label="Add to a list"
			text="Add"
			kind="quiet"
			disabled={!lists.value}
			onclick={() => (adding = true)}
		/>
	{/snippet}
	<Loaded resource={lists}>
		{#snippet waiting()}<BlankText />{/snippet}
		{#snippet children()}
			<Stack>
				{#if holding.length > 0}
					<Collection
						items={holding}
						key={({ list }) => list.id}
						label="Your lists with this release"
						rows
					>
						{#snippet item(mine)}
							<div class="list" id={mine.itemId}>
								<a href={resolve('/lists/[id]', { id: mine.list.id })}>{mine.list.name}</a>
								<ActionButton
									icon={X}
									label="Remove from {mine.list.name}"
									kind="quiet"
									action={() => remove(mine)}
								/>
							</div>
						{/snippet}
					</Collection>
				{:else}
					<p class="none">Not in any of your lists.</p>
				{/if}
				<Message>{message}</Message>
			</Stack>
			<Dialog
				title="Add to a list"
				bind:open={adding}
				returnFocus={() => document.getElementById(uid)}
			>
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
			</Dialog>
		{/snippet}
	</Loaded>
</Section>

<style>
	.list {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-small);
		margin-block: calc(-1 * var(--space-small));
	}

	.none {
		color: var(--color-text-muted);
	}
</style>
