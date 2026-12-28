<script lang="ts">
	import { SearchForm, Users } from '#lib/components/admin/index.ts';
	import { PageTitle } from '#lib/components/shared/index.ts';
	import { Stack } from '#lib/components/ui/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let query = $derived(data.query);
</script>

<Stack>
	<PageTitle title="Users" />
	<SearchForm label="Find users" submitLabel="Find" name="q" bind:value={query} />
	{#key data.query}<Users query={data.query} />{/key}
</Stack>
