<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { MetadataCandidate } from '#lib/api/admin.ts';
	import { Stack } from '#lib/components/ui/index.ts';
	import { anyMetadataType } from './metadata-type.ts';
	import MetadataResults from './MetadataResults.svelte';
	import MetadataTypeSelect from './MetadataTypeSelect.svelte';
	import SearchForm from './SearchForm.svelte';

	type Props = {
		suggestion?: string;
		startType?: string;
		actions: Snippet<[MetadataCandidate]>;
	};

	let { suggestion = '', startType = anyMetadataType, actions }: Props = $props();

	let query = $derived(suggestion);
	let type = $derived(startType);
	let searched = $state({ query: '', type: anyMetadataType });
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
			searched = { query: query.trim(), type };
			searches++;
		}}
	>
		{#snippet children(searchAgain)}
			<MetadataTypeSelect name="metadata_type" bind:value={type} onchange={searchAgain} />
		{/snippet}
	</SearchForm>
	{#key searches}
		{#if searched.query}<MetadataResults {...searched} {actions} />{/if}
	{/key}
</Stack>
