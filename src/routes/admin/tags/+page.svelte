<script lang="ts">
	import { SearchForm, TagList } from '#lib/components/admin/index.ts';
	import { tagSortOptions } from '#lib/components/catalog/index.ts';
	import { FilterForm, PageTitle, TitleBar } from '#lib/components/shared/index.ts';
	import { Select, Stack } from '#lib/components/ui/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let query = $derived(data.query);
	let sort = $derived(data.sort);
</script>

<Stack>
	<PageTitle title="Edit tags" />
	<TitleBar>
		{#snippet aside()}
			{#if !data.query}
				<FilterForm label="Sort tags">
					{#snippet children(apply)}
						<Select
							label="Sort by"
							name="sort"
							inline
							options={tagSortOptions}
							bind:value={sort}
							onchange={apply}
						/>
					{/snippet}
				</FilterForm>
			{/if}
		{/snippet}
		<SearchForm label="Find tags" submitLabel="Find" name="q" bind:value={query} />
	</TitleBar>
	{#key data}<TagList query={data.query} sort={data.sort} />{/key}
</Stack>
