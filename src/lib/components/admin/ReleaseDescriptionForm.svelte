<script lang="ts">
	import { updateRelease } from '#lib/api/admin-releases.ts';
	import type { Release, SourcedText } from '#lib/api/catalog.ts';
	import { ActionForm } from '#lib/components/shared/index.ts';
	import { TextArea, TextField } from '#lib/components/ui/index.ts';

	type Props = { release: Release; onsaved: (release: Release) => void };

	let { release, onsaved }: Props = $props();

	const stored = $derived(
		JSON.stringify(release.description ?? { text: '', source_url: '', license: '' })
	);
	let description = $derived.by(() => {
		const copy = $state(JSON.parse(stored) as SourcedText);
		return copy;
	});

	async function save() {
		onsaved(await updateRelease(release.id, { description }));
	}
</script>

<ActionForm
	label="Description"
	submitLabel="Save description"
	action={save}
	doneMessage="Description saved."
	fields={{
		'description.text': 'Description',
		'description.source_url': 'Source address',
		'description.license': 'License'
	}}
>
	<TextArea label="Description" name="text" bind:value={description.text} />
	<TextField
		label="Source address"
		name="source_url"
		type="url"
		bind:value={description.source_url}
	/>
	<TextField label="License" name="license" bind:value={description.license} />
</ActionForm>
