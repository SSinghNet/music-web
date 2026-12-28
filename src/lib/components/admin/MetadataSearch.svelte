<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { MetadataCandidate } from '#lib/api/admin.ts';
	import { Button, Cluster, Stack, TextField } from '#lib/components/ui/index.ts';
	import MetadataResults from './MetadataResults.svelte';

	type Props = { suggestion?: string; actions: Snippet<[MetadataCandidate]> };

	let { suggestion = '', actions }: Props = $props();

	let query = $derived(suggestion);
	let searched = $state('');
	let searches = $state(0);
</script>

<Stack>
	<form
		aria-label="Search MusicBrainz"
		onsubmit={(event) => {
			event.preventDefault();
			searched = query.trim();
			searches++;
		}}
	>
		<Cluster>
			<TextField
				label="Search MusicBrainz"
				name="metadata"
				type="search"
				maxlength={200}
				required
				bind:value={query}
			/>
			<Button type="submit">Search MusicBrainz</Button>
		</Cluster>
	</form>
	{#key searches}
		{#if searched}<MetadataResults query={searched} {actions} />{/if}
	{/key}
</Stack>
