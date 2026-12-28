<script lang="ts">
	import X from '@lucide/svelte/icons/x';
	import { updateRelease } from '#lib/api/admin-releases.ts';
	import type { Link, Release } from '#lib/api/catalog.ts';
	import { restoreFocus } from '#lib/components/library/focus.ts';
	import { ActionForm } from '#lib/components/shared/index.ts';
	import { Button, IconButton, TextField } from '#lib/components/ui/index.ts';
	import FormRow from './FormRow.svelte';

	type Props = { release: Release; onsaved: (release: Release) => void };

	let { release, onsaved }: Props = $props();

	const uid = $props.id();

	const stored = $derived(JSON.stringify(release.links));
	let links = $derived.by(() => {
		const copy = $state(JSON.parse(stored) as Link[]);
		return copy;
	});

	const fields = $derived({
		links: 'Links',
		...Object.fromEntries(
			links.flatMap((_, index) => [
				[`links.values[${index}].type`, `Type of link ${index + 1}`],
				[`links.values[${index}].url`, `Address of link ${index + 1}`]
			])
		)
	});

	async function remove(index: number) {
		links.splice(index, 1);
		await restoreFocus([`${uid}-${index}`, `${uid}-${index - 1}`, `${uid}-add`]);
	}

	async function save() {
		onsaved(await updateRelease(release.id, { links: { values: links } }));
	}
</script>

<ActionForm
	label="Links"
	submitLabel="Save links"
	action={save}
	doneMessage="Links saved."
	{fields}
>
	{#each links as link, index (index)}
		<FormRow legend="Link {index + 1}">
			<TextField label="Type" name="type" required bind:value={link.type} />
			<TextField label="Address" name="url" type="url" required bind:value={link.url} />
			{#snippet actions()}
				<IconButton
					id="{uid}-{index}"
					icon={X}
					label="Remove link {index + 1}"
					hint="Remove"
					kind="quiet"
					onclick={() => remove(index)}
				/>
			{/snippet}
		</FormRow>
	{:else}
		<p>No links.</p>
	{/each}
	<div>
		<Button id="{uid}-add" onclick={() => links.push({ type: '', url: '' })}>Add a link</Button>
	</div>
</ActionForm>
