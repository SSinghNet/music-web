<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { MetadataCandidate } from '#lib/api/admin.ts';
	import { Stack } from '#lib/components/ui/index.ts';
	import MetadataResults from './MetadataResults.svelte';
	import SearchForm from './SearchForm.svelte';

	type Props = { suggestion?: string; actions: Snippet<[MetadataCandidate]> };

	let { suggestion = '', actions }: Props = $props();

	let query = $derived(suggestion);
	let searched = $state('');
	let searches = $state(0);
</script>

<Stack>
	<SearchForm
		label="Search MusicBrainz"
		name="metadata"
		required
		bind:value={query}
		onsubmit={(event) => {
			event.preventDefault();
			searched = query.trim();
			searches++;
		}}
	/>
	{#key searches}
		{#if searched}<MetadataResults query={searched} {actions} />{/if}
	{/key}
</Stack>
