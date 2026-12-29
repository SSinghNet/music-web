<script lang="ts">
	import X from '@lucide/svelte/icons/x';
	import { updateRelease } from '#lib/api/admin-releases.ts';
	import type { Release, ReleaseRecordLabel } from '#lib/api/catalog.ts';
	import { restoreFocus } from '#lib/components/library/focus.ts';
	import { ActionForm } from '#lib/components/shared/index.ts';
	import { Button, IconButton, TextField } from '#lib/components/ui/index.ts';
	import FormRow from './FormRow.svelte';

	type Props = { release: Release; onsaved: (release: Release) => void };

	let { release, onsaved }: Props = $props();

	const uid = $props.id();

	const stored = $derived(JSON.stringify(release.record_labels));
	let labels = $derived.by(() => {
		const copy = $state(JSON.parse(stored) as ReleaseRecordLabel[]);
		return copy;
	});

	const fields = $derived({
		record_labels: 'Labels',
		...Object.fromEntries(
			labels.map((_, index) => [
				`record_labels.values[${index}].name`,
				`Name of label ${index + 1}`
			])
		)
	});

	async function remove(index: number) {
		labels.splice(index, 1);
		await restoreFocus([`${uid}-${index}`, `${uid}-${index - 1}`, `${uid}-add`]);
	}

	async function save() {
		const known = new Map(release.record_labels.map(({ id, name }) => [id, name]));
		const values = labels.map(({ id, name }) =>
			known.get(id) === name ? { id, name } : { id: '', name }
		);
		onsaved(await updateRelease(release.id, { record_labels: { values } }));
	}
</script>

<ActionForm
	label="Labels"
	submitLabel="Save labels"
	action={save}
	doneMessage="Labels saved."
	{fields}
>
	{#each labels as label, index (index)}
		<FormRow legend="Label {index + 1}">
			<TextField label="Name" name="name" required maxlength={500} bind:value={label.name} />
			{#snippet actions()}
				<IconButton
					id="{uid}-{index}"
					icon={X}
					label="Remove label {index + 1}"
					hint="Remove"
					kind="quiet"
					onclick={() => remove(index)}
				/>
			{/snippet}
		</FormRow>
	{:else}
		<p>No labels.</p>
	{/each}
	<div>
		<Button id="{uid}-add" onclick={() => labels.push({ id: '', name: '' })}>Add a label</Button>
	</div>
</ActionForm>
