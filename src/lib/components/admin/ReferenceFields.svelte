<script lang="ts">
	import { tick } from 'svelte';
	import type { MusicBrainzReference } from '#lib/api/admin.ts';
	import { Button, TextField } from '#lib/components/ui/index.ts';
	import EditionPicker from './EditionPicker.svelte';

	type Props = { reference: MusicBrainzReference; id?: string };

	let { reference = $bindable(), id }: Props = $props();

	const uid = $props.id();

	const group = $derived(reference.release_group_id.trim());
	let opened = $state('');

	async function choose(edition: string) {
		reference.edition_id = edition;
		await tick();
		document.getElementById(uid)?.focus();
	}
</script>

<TextField
	{id}
	label="Release group ID"
	name="release_group_id"
	autocomplete="off"
	spellcheck={false}
	bind:value={reference.release_group_id}
/>
<div>
	<Button disabled={!group || group === opened} onclick={() => (opened = group)}>
		Show its editions
	</Button>
</div>
{#key group}
	{#if group && group === opened}
		<EditionPicker releaseGroupId={group} onchoose={choose} />
	{/if}
{/key}
<TextField
	id={uid}
	label="Edition ID (only for one edition, such as a deluxe edition)"
	name="edition_id"
	autocomplete="off"
	spellcheck={false}
	bind:value={reference.edition_id}
/>
<TextField
	label="Recording ID (only for a track)"
	name="recording_id"
	autocomplete="off"
	spellcheck={false}
	bind:value={reference.recording_id}
/>
