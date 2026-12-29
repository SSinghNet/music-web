<script lang="ts">
	import { ApiError } from '#lib/api/errors.ts';
	import { moveListItem, removeListItem, type ListItem } from '#lib/api/library.ts';
	import { ReleaseCard } from '#lib/components/catalog/index.ts';
	import { ActionError, PagedCollection } from '#lib/components/shared/index.ts';
	import { Message, Stack } from '#lib/components/ui/index.ts';
	import { Action } from '#lib/state/action.svelte.ts';
	import { neighbours, restoreFocus } from './focus.ts';
	import ListItemControls from './ListItemControls.svelte';
	import Place from './Place.svelte';
	import type { Pager } from '#lib/state/pager.svelte.ts';

	type Props = { listId: string; pager: Pager<ListItem>; editable: boolean };

	let { listId, pager, editable }: Props = $props();

	let region = $state<HTMLElement>();
	let changed = $state('');
	let message = $state('');
	let work = async () => {};
	const change = new Action(() => work());

	const changedIsShown = $derived(pager.items.some(({ id }) => id === changed));

	async function apply(item: ListItem, request: () => Promise<void>, done: string) {
		if (change.busy) return;
		changed = item.id;
		message = '';
		work = async () => {
			try {
				await request();
				message = done;
			} catch (error) {
				if (error instanceof ApiError && [400, 404].includes(error.status)) await pager.reload();
				throw error;
			}
			await pager.reload();
		};
		await change.run();
	}

	async function move(item: ListItem, position: number, control: string) {
		const title = item.release?.title;
		await apply(
			item,
			() => moveListItem(listId, item.id, position),
			`Moved ${title} to position ${position}.`
		);
		await restoreFocus([control, item.id], region);
	}

	async function remove(item: ListItem) {
		const next = neighbours(pager.items, item.id);
		await apply(item, () => removeListItem(listId, item.id), `Removed ${item.release?.title}.`);
		await restoreFocus([`${item.id}-remove`, ...next.map((id) => `${id}-remove`)], region);
	}
</script>

{#snippet problem(error: Error)}
	<ActionError {error} fields={{ position: 'Position' }} />
{/snippet}

<section bind:this={region} tabindex="-1" aria-label="Releases in this list">
	<Stack>
		<Message>{message}</Message>
		{#if change.error && !changedIsShown}{@render problem(change.error)}{/if}
		<PagedCollection {pager} label="Releases" blank="card">
			{#snippet item(entry)}
				{#if entry.release}
					<ReleaseCard release={entry.release}>
						{#if editable}
							<div class="controls">
								<Place term="Position" value={entry.position} />
								<ListItemControls
									id={entry.id}
									title={entry.release.title}
									position={entry.position}
									last={pager.total}
									onmove={(position, control) => move(entry, position, control)}
									onremove={() => remove(entry)}
								/>
							</div>
						{:else}
							<Place term="Position" value={entry.position} />
						{/if}
						{#if change.error && changed === entry.id}{@render problem(change.error)}{/if}
					</ReleaseCard>
				{/if}
			{/snippet}
		</PagedCollection>
	</Stack>
</section>

<style>
	.controls {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
	}

	.controls:has(> :global(:last-child:not(:first-child))) {
		margin-block: calc(-1 * var(--space-small));
	}
</style>
