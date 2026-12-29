<script lang="ts">
	import { untrack } from 'svelte';
	import { resolve } from '$app/paths';
	import { mergeRecordLabel, renameRecordLabel } from '#lib/api/admin.ts';
	import { getRecordLabel, searchRecordLabels, type RecordLabel } from '#lib/api/catalog.ts';
	import { restoreFocus } from '#lib/components/library/focus.ts';
	import { ActionForm, SearchPicker } from '#lib/components/shared/index.ts';
	import { Heading, Message, Section, TextField } from '#lib/components/ui/index.ts';
	import { formatNumber } from '#lib/format.ts';
	import EditorHeader from './EditorHeader.svelte';
	import { Latest } from './latest.svelte.ts';
	import LookedUp from './LookedUp.svelte';
	import Sections from './Sections.svelte';

	let { id }: { id: string } = $props();

	const label = new Latest(untrack(() => () => getRecordLabel(id)));
	const parents = [
		{ name: 'Admin', href: resolve('/admin') },
		{ name: 'Labels', href: resolve('/labels') }
	];
	const stored = $derived(label.value?.name ?? '');
	const currentId = $derived(label.value?.id ?? id);
	const fromMusicBrainz = $derived(Boolean(label.value?.details?.musicbrainz_id));
	let name = $derived(stored);
	let region = $state<HTMLElement>();
	let other = $state.raw<RecordLabel>();
	let target = $state.raw<RecordLabel>();

	async function rename() {
		const renamed = await renameRecordLabel(currentId, name);
		label.set({ ...renamed, details: label.value?.details });
	}
</script>

<div bind:this={region} tabindex="-1">
	{#if target || !label.value}<Heading level={1}>Edit label</Heading>{/if}
	{#if target}
		<Message>
			{stored} is merged into
			<a href={resolve('/admin/labels/[id]', { id: target.id })}>
				{target.name}
			</a>, which is now on {formatNumber(target.release_count)} releases.
		</Message>
	{:else}
		<LookedUp latest={label}>
			{#snippet children(current)}
				<EditorHeader
					kind="Edit label"
					title={current.name}
					note="Releases: {formatNumber(current.release_count)}"
					{parents}
				>
					<a href={resolve('/labels/[id]', { id: currentId })}>See the public page</a>
				</EditorHeader>
				<Sections>
					<Section title="Rename">
						<ActionForm
							label="Rename"
							submitLabel="Rename"
							action={rename}
							doneMessage="Label renamed."
							fields={{ name: 'Name' }}
						>
							{#if fromMusicBrainz}
								<p>
									A name you give is no longer updated from MusicBrainz. Leave it empty to use the
									name from MusicBrainz again.
								</p>
							{/if}
							<TextField
								label="Name"
								name="name"
								required={!fromMusicBrainz}
								maxlength={500}
								bind:value={name}
							/>
						</ActionForm>
					</Section>
					<Section title="Merge into another label">
						<p>Its releases, and those found for it later, get the other label.</p>
						<ActionForm
							label="Merge"
							submitLabel="Merge"
							question="Merge {current.name} into {other?.name}? {current.name} is no longer shown. This cannot be undone."
							action={async () => {
								if (!other) return;
								target = await mergeRecordLabel(currentId, other.id);
								await restoreFocus([], region);
							}}
						>
							<SearchPicker
								label="Find the other label"
								search={searchRecordLabels}
								describe={(found) =>
									`${found.name} (${formatNumber(found.release_count)})${found.id === currentId ? ', this label' : ''}`}
								unavailable={(found) => found.id === currentId}
								bind:chosen={other}
							/>
						</ActionForm>
					</Section>
				</Sections>
			{/snippet}
		</LookedUp>
	{/if}
</div>
