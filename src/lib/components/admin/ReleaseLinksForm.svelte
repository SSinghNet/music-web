<script lang="ts">
	import { updateRelease } from '#lib/api/admin-releases.ts';
	import type { Link, Release } from '#lib/api/catalog.ts';
	import { ActionForm } from '#lib/components/shared/index.ts';
	import { Button, TextField } from '#lib/components/ui/index.ts';

	type Props = { release: Release; onsaved: (release: Release) => void };

	let { release, onsaved }: Props = $props();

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
		<fieldset>
			<legend>Link {index + 1}</legend>
			<TextField label="Type" name="type" required bind:value={link.type} />
			<TextField label="Address" name="url" type="url" required bind:value={link.url} />
			<Button aria-label="Remove link {index + 1}" onclick={() => links.splice(index, 1)}>
				Remove
			</Button>
		</fieldset>
	{:else}
		<p>No links.</p>
	{/each}
	<div><Button onclick={() => links.push({ type: '', url: '' })}>Add a link</Button></div>
</ActionForm>
