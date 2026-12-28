<script lang="ts">
	import { resolve } from '$app/paths';
	import { addRelease } from '#lib/api/admin.ts';
	import type { Release } from '#lib/api/catalog.ts';
	import { ActionForm } from '#lib/components/shared/index.ts';
	import { Message, Stack } from '#lib/components/ui/index.ts';
	import { emptyReference, lookupWaiting, referenceFields } from './reference.ts';
	import ReferenceFields from './ReferenceFields.svelte';

	let reference = $state(emptyReference());
	let added = $state.raw<Release>();

	async function add() {
		added = undefined;
		added = await addRelease(reference);
		reference = emptyReference();
	}
</script>

<Stack>
	<ActionForm
		label="Add by MusicBrainz ID"
		submitLabel="Add to catalog"
		action={add}
		waiting={lookupWaiting}
		fields={referenceFields}
	>
		<ReferenceFields bind:reference />
	</ActionForm>
	<Message>
		{#if added}
			In the catalog: <a href={resolve('/releases/[id]', { id: added.id })}>{added.title}</a>
		{/if}
	</Message>
</Stack>
