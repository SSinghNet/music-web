<script lang="ts">
	import { TagItem } from '#lib/components/catalog/index.ts';
	import { PagedCollection, PageTitle } from '#lib/components/shared/index.ts';
	import { Stack } from '#lib/components/ui/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Stack>
	<PageTitle title="Tags" />
	<PagedCollection pager={data.tags} label="Tags">
		{#snippet item(tag)}<TagItem {tag} />{/snippet}
	</PagedCollection>
</Stack>
