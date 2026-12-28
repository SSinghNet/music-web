<script lang="ts">
	import { onDestroy, type Component } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { addRelease, type SpotifyPick } from '#lib/api/spotify.ts';
	import { ActionError } from '#lib/components/shared/index.ts';
	import { IconButton, Waiting } from '#lib/components/ui/index.ts';
	import { Action } from '#lib/state/action.svelte.ts';

	type Props = { picked: SpotifyPick; label: string; icon: Component };

	let { picked, label, icon }: Props = $props();

	let left = false;
	onDestroy(() => (left = true));

	const adding = new Action(async () => {
		const id = await addRelease(picked);
		if (!left) await goto(resolve('/releases/[id]', { id }));
	});

	const action = $derived(adding.error ? `Try again: ${label.toLowerCase()}` : label);
</script>

<div class="add-release">
	<IconButton
		{icon}
		label="{action} {picked.title}"
		hint={action}
		kind="quiet"
		busy={adding.busy}
		onclick={adding.run}
	/>
	<Waiting active={adding.busy}>
		Looking it up in MusicBrainz. This can take 30 seconds. Stay on this page.
	</Waiting>
	{#if adding.error}
		<ActionError
			error={adding.error}
			fields={{ title: 'The title', artists: 'The artists', release_date: 'The release date' }}
		/>
	{/if}
</div>

<style>
	.add-release {
		display: contents;
	}
</style>
