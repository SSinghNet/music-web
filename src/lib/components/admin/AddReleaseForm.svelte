<script lang="ts">
	import { resolve } from '$app/paths';
	import { addRelease } from '#lib/api/admin.ts';
	import type { Release } from '#lib/api/catalog.ts';
	import { Message, Stack } from '#lib/components/ui/index.ts';
	import AdminForm from './AdminForm.svelte';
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
	<AdminForm
		label="Add by MusicBrainz ID"
		submitLabel="Add to catalog"
		action={add}
		waiting={lookupWaiting}
		fields={referenceFields}
	>
		<ReferenceFields bind:reference />
	</AdminForm>
	{#if added}
		<Message>
			In the catalog: <a href={resolve('/releases/[id]', { id: added.id })}>{added.title}</a>
		</Message>
	{/if}
</Stack>
