<script lang="ts">
	import { untrack } from 'svelte';
	import { resolve } from '$app/paths';
	import { deleteTag, mergeTag, renameTag } from '#lib/api/admin.ts';
	import { getTag, searchTags, type Tag } from '#lib/api/catalog.ts';
	import { restoreFocus } from '#lib/components/library/focus.ts';
	import {
		ActionButton,
		ActionForm,
		PageTitle,
		SearchPicker
	} from '#lib/components/shared/index.ts';
	import { Message, Section, TextField } from '#lib/components/ui/index.ts';
	import { formatNumber } from '#lib/format.ts';
	import EditorHeader from './EditorHeader.svelte';
	import { Latest } from './latest.svelte.ts';
	import LookedUp from './LookedUp.svelte';
	import Sections from './Sections.svelte';

	let { id }: { id: string } = $props();

	const tag = new Latest(untrack(() => () => getTag(id)));
	const parents = [
		{ name: 'Admin', href: resolve('/admin') },
		{ name: 'Tags', href: resolve('/admin/tags') }
	];
	const stored = $derived(tag.value?.name ?? '');
	let name = $derived(stored);
	let deleted = $state(false);
	let region = $state<HTMLElement>();
	let other = $state.raw<Tag>();
	let target = $state.raw<Tag>();

	async function remove() {
		await deleteTag(id);
		deleted = true;
		await restoreFocus([], region);
	}
</script>

<div bind:this={region} tabindex="-1">
	{#if deleted || target || !tag.value}<PageTitle title="Edit tag" />{/if}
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
				<EditorHeader
					kind="Edit tag"
					title={current.name}
					note="Releases: {formatNumber(current.release_count)}"
					{parents}
				>
					<a href={resolve('/tags/[id]', { id })}>See the public page</a>
				</EditorHeader>
				<Sections>
					<Section title="Rename">
						<ActionForm
							label="Rename"
							submitLabel="Rename"
							action={async () => tag.set(await renameTag(id, name))}
							doneMessage="Tag renamed."
							fields={{ name: 'Name' }}
						>
							<TextField label="Name" name="name" required maxlength={100} bind:value={name} />
						</ActionForm>
					</Section>
					<Section title="Merge into another tag">
						<p>Its releases get the other tag, and this tag is deleted.</p>
						<ActionForm
							label="Merge"
							submitLabel="Merge"
							question="Merge {current.name} into {other?.name}? {current.name} is deleted. This cannot be undone."
							action={async () => {
								if (!other) return;
								target = await mergeTag(id, other.id);
								await restoreFocus([], region);
							}}
						>
							<SearchPicker
								label="Find the other tag"
								search={searchTags}
								describe={(found) =>
									`${found.name} (${formatNumber(found.release_count)})${found.id === id ? ', this tag' : ''}`}
								unavailable={(found) => found.id === id}
								bind:chosen={other}
							/>
						</ActionForm>
					</Section>
					<Section title="Delete">
						<ActionButton
							action={remove}
							question="Delete the tag {current.name}? It is removed from {formatNumber(
								current.release_count
							)} releases. This cannot be undone."
						>
							Delete tag
						</ActionButton>
					</Section>
				</Sections>
			{/snippet}
		</LookedUp>
	{/if}
</div>
