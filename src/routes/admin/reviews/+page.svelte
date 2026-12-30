<script lang="ts">
	import { SearchForm, Reviews } from '#lib/components/admin/index.ts';
	import { PageTitle } from '#lib/components/shared/index.ts';
	import { Stack } from '#lib/components/ui/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let query = $derived(data.query);
</script>

<Stack>
	<PageTitle title="Reviews" />
	<SearchForm label="Find reviews" submitLabel="Find" name="q" bind:value={query} />
	{#key data.query}<Reviews query={data.query} />{/key}
</Stack>
