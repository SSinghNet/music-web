<script lang="ts">
	import { RecordLabelCollection, recordLabelSortOptions } from '#lib/components/catalog/index.ts';
	import { FilterForm, PageTitle, TitleBar } from '#lib/components/shared/index.ts';
	import { Select, Stack } from '#lib/components/ui/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let sort = $derived(data.sort);
</script>

<Stack>
	<TitleBar>
		{#snippet aside()}
			<FilterForm label="Sort labels">
				{#snippet children(apply)}
					<Select
						label="Sort by"
						name="sort"
						inline
						options={recordLabelSortOptions}
						bind:value={sort}
						onchange={apply}
					/>
				{/snippet}
			</FilterForm>
		{/snippet}
		<PageTitle title="Labels" />
	</TitleBar>
	<RecordLabelCollection pager={data.labels} />
</Stack>
