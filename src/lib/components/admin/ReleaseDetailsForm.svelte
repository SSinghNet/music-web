<script lang="ts">
	import { updateRelease } from '#lib/api/admin-releases.ts';
	import type { Release, ReleaseType } from '#lib/api/catalog.ts';
	import { ActionForm } from '#lib/components/shared/index.ts';
	import { Select, TextArea, TextField } from '#lib/components/ui/index.ts';
	import { typeLabel } from '#lib/filters.ts';
	import DateFields from './DateFields.svelte';
	import { dateDraft, dateFrom } from './dates.ts';

	type Props = { release: Release; onsaved: (release: Release) => void };

	let { release, onsaved }: Props = $props();

	const track: ReleaseType = 'RELEASE_TYPE_TRACK';
	const typeOptions = (
		[
			'RELEASE_TYPE_ALBUM',
			'RELEASE_TYPE_EP',
			'RELEASE_TYPE_SINGLE',
			'RELEASE_TYPE_BROADCAST',
			'RELEASE_TYPE_OTHER'
		] as const
	).map((value) => ({ value, label: typeLabel(value) }));

	const draftOf = (from: Release) => ({
		title: from.title,
		type: from.type as string,
		secondaryTypes: from.secondary_types.join('\n'),
		released: dateDraft(from.release_date),
		firstReleased: dateDraft(from.first_release_date),
		disambiguation: from.disambiguation,
		editionNote: from.edition_note
	});

	const stored = $derived(JSON.stringify(draftOf(release)));
	let draft = $derived.by(() => {
		const copy = $state(JSON.parse(stored) as ReturnType<typeof draftOf>);
		return copy;
	});

	async function save() {
		onsaved(
			await updateRelease(release.id, {
				title: draft.title,
				type: draft.type as ReleaseType,
				secondary_types: {
					values: draft.secondaryTypes
						.split('\n')
						.map((line) => line.trim())
						.filter(Boolean)
				},
				release_date: dateFrom(draft.released),
				first_release_date: dateFrom(draft.firstReleased),
				disambiguation: draft.disambiguation,
				edition_note: draft.editionNote
			})
		);
	}
</script>

<ActionForm
	label="Details"
	submitLabel="Save details"
	action={save}
	doneMessage="Details saved."
	fields={{
		title: 'Title',
		type: 'Type',
		secondary_types: 'Other types',
		release_date: 'Release date',
		first_release_date: 'First release date',
		disambiguation: 'Note',
		edition_note: 'Edition'
	}}
>
	<TextField label="Title" name="title" required bind:value={draft.title} />
	{#if release.type !== track}
		<Select label="Type" name="type" options={typeOptions} bind:value={draft.type} />
	{/if}
	<TextArea
		label="Other types, one on each line, such as Live"
		name="secondary_types"
		bind:value={draft.secondaryTypes}
	/>
	<DateFields legend="Release date" name="release_date" bind:date={draft.released} />
	<DateFields
		legend="First release date"
		name="first_release_date"
		bind:date={draft.firstReleased}
	/>
	<TextField label="Note" name="disambiguation" bind:value={draft.disambiguation} />
	<TextField label="Edition" name="edition_note" bind:value={draft.editionNote} />
</ActionForm>
