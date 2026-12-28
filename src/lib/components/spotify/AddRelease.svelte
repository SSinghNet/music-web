<script lang="ts">
	import { onDestroy } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { addRelease, type SpotifyPick } from '#lib/api/spotify.ts';
	import { ActionError } from '#lib/components/shared/index.ts';
	import { Button, Message } from '#lib/components/ui/index.ts';
	import { Action } from '#lib/state/action.svelte.ts';

	let { picked, label }: { picked: SpotifyPick; label: string } = $props();

	let left = false;
	onDestroy(() => (left = true));

	const adding = new Action(async () => {
		const id = await addRelease(picked);
		if (!left) await goto(resolve('/releases/[id]', { id }));
	});

	const action = $derived(adding.error ? `Try again: ${label.toLowerCase()}` : label);
</script>

<div>
	<Button aria-label="{action} {picked.title}" disabled={adding.busy} onclick={adding.run}>
		{action}
	</Button>
	{#if adding.busy}
		<Message>Looking it up in MusicBrainz. This can take 30 seconds. Stay on this page.</Message>
	{:else if adding.error}
		<ActionError
			error={adding.error}
			fields={{ title: 'The title', artists: 'The artists', release_date: 'The release date' }}
		/>
	{/if}
</div>
