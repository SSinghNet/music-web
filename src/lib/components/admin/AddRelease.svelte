<script lang="ts">
	import { resolve } from '$app/paths';
	import { addRelease, type MusicBrainzReference } from '#lib/api/admin.ts';
	import type { Release } from '#lib/api/catalog.ts';
	import { ActionError } from '#lib/components/shared/index.ts';
	import { Button, Message, Waiting } from '#lib/components/ui/index.ts';
	import { Action } from '#lib/state/action.svelte.ts';
	import { lookupWaiting, referenceFields } from './reference.ts';

	let { reference, title }: { reference: MusicBrainzReference; title: string } = $props();

	let added = $state.raw<Release>();

	const adding = new Action(async () => {
		added = await addRelease(reference);
	});
	const label = $derived(adding.error ? 'Try again' : 'Add to catalog');
</script>

{#if added}
	<Message>
		In the catalog: <a href={resolve('/releases/[id]', { id: added.id })}>{added.title}</a>
	</Message>
{:else}
	<Button aria-label="{label}: {title}" disabled={adding.busy} onclick={adding.run}>{label}</Button>
	{#if adding.busy}
		<Waiting>{lookupWaiting}</Waiting>
	{:else if adding.error}
		<ActionError error={adding.error} fields={referenceFields} />
	{/if}
{/if}
