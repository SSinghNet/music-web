<script lang="ts">
	import type { MusicBrainzReference } from '#lib/api/admin.ts';
	import { Button, Dialog, TextField } from '#lib/components/ui/index.ts';
	import EditionPicker from './EditionPicker.svelte';

	type Props = { reference: MusicBrainzReference; id?: string };

	let { reference = $bindable(), id }: Props = $props();

	const uid = $props.id();

	const group = $derived(reference.release_group_id.trim());
	let choosing = $state(false);
	let chosen = false;

	function show() {
		chosen = false;
		choosing = true;
	}

	function choose(edition: string) {
		reference.edition_id = edition;
		chosen = true;
		choosing = false;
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
	<Button disabled={!group} onclick={show}>Show its editions</Button>
</div>
<Dialog
	title="Editions"
	bind:open={choosing}
	returnFocus={() => (chosen ? document.getElementById(uid) : undefined)}
>
	<EditionPicker releaseGroupId={group} onchoose={choose} />
</Dialog>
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
