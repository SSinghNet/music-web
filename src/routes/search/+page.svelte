<script lang="ts">
	import { SearchResults } from '#lib/components/catalog/index.ts';
	import { PageTitle } from '#lib/components/shared/index.ts';
	import { Message, Stack } from '#lib/components/ui/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Stack>
	<PageTitle title={data.query ? `Search: ${data.query}` : 'Search'} />
	{#if data.results}
		<SearchResults results={data.results} />
	{:else}
		<Message>Enter something to search for.</Message>
	{/if}
</Stack>
