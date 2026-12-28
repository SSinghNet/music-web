<script lang="ts">
	import { untrack } from 'svelte';
	import { resolve } from '$app/paths';
	import { deleteTag, mergeTag, renameTag } from '#lib/api/admin.ts';
	import { getTag, searchTags, type Tag } from '#lib/api/catalog.ts';
	import { TagItem } from '#lib/components/catalog/index.ts';
	import { ActionButton, ActionForm } from '#lib/components/shared/index.ts';
	import { Heading, Message, TextField } from '#lib/components/ui/index.ts';
	import { formatNumber } from '#lib/format.ts';
	import { Latest } from './latest.svelte.ts';
	import LookedUp from './LookedUp.svelte';
	import SearchPicker from './SearchPicker.svelte';

	let { id }: { id: string } = $props();

	const tag = new Latest(untrack(() => () => getTag(id)));
	const stored = $derived(tag.value?.name ?? '');
	let name = $derived(stored);
	let deleted = $state(false);
	let target = $state.raw<Tag>();

	async function remove() {
		await deleteTag(id);
		deleted = true;
	}
</script>

{#if deleted}
	<Message>The tag {stored} is deleted.</Message>
{:else if target}
	<Message>
		{stored} is merged into
		<a href={resolve('/admin/tags/[id]', { id: target.id })}>
			{target.name}
		</a>, which is now on {formatNumber(target.release_count)} releases.
	</Message>
{:else}
	<LookedUp latest={tag}>
		{#snippet children(current)}
			<Heading level={2}>{current.name}</Heading>
			<p><TagItem tag={current} /></p>
			<section>
				<Heading level={2}>Rename</Heading>
				<ActionForm
					label="Rename"
					submitLabel="Rename"
					action={async () => tag.set(await renameTag(id, name))}
					doneMessage="Tag renamed."
					fields={{ name: 'Name' }}
				>
					<TextField label="Name" name="name" required maxlength={100} bind:value={name} />
				</ActionForm>
			</section>
			<section>
				<Heading level={2}>Merge into another tag</Heading>
				<p>Its releases get the other tag, and this tag is deleted.</p>
				<SearchPicker label="Find the other tag" results="Tags found" search={searchTags}>
					{#snippet item(other)}
						<div>{other.name} ({formatNumber(other.release_count)})</div>
						{#if other.id === id}
							<div>This tag</div>
						{:else}
							<ActionButton
								label="Merge into {other.name}"
								question="Merge {current.name} into {other.name}? {current.name} is deleted. This cannot be undone."
								action={async () => {
									target = await mergeTag(id, other.id);
								}}
							>
								Merge
							</ActionButton>
						{/if}
					{/snippet}
				</SearchPicker>
			</section>
			<section>
				<Heading level={2}>Delete</Heading>
				<ActionButton
					action={remove}
					question="Delete the tag {current.name}? It is removed from {formatNumber(
						current.release_count
					)} releases. This cannot be undone."
				>
					Delete tag
				</ActionButton>
			</section>
		{/snippet}
	</LookedUp>
{/if}
