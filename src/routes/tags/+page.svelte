<script lang="ts">
	import { TagItem, tagSortOptions } from '#lib/components/catalog/index.ts';
	import { FilterForm, PagedCollection, PageTitle } from '#lib/components/shared/index.ts';
	import { Select, Stack } from '#lib/components/ui/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let sort = $derived(data.sort);
</script>

<Stack>
	<PageTitle title="Tags" />
	<FilterForm label="Sort tags">
		{#snippet children(apply)}
			<Select
				label="Sort by"
				name="sort"
				options={tagSortOptions}
				bind:value={sort}
				onchange={apply}
			/>
		{/snippet}
	</FilterForm>
	<PagedCollection pager={data.tags} label="Tags">
		{#snippet item(tag)}<TagItem {tag} />{/snippet}
	</PagedCollection>
</Stack>
