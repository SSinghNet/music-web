<script lang="ts">
	import { untrack } from 'svelte';
	import { resolve } from '$app/paths';
	import { searchTags } from '#lib/api/catalog.ts';
	import { listSortedTags } from '#lib/api/library.ts';
	import { tagSort } from '#lib/components/catalog/index.ts';
	import { PagedCollection } from '#lib/components/shared/index.ts';
	import { formatNumber } from '#lib/format.ts';
	import { keep } from '#lib/state/kept.ts';
	import { Pager } from '#lib/state/pager.svelte.ts';

	let { query, sort = 'name' }: { query: string; sort?: string } = $props();

	const searched = untrack(() => query);
	const order = untrack(() => tagSort(sort));
	const tags = keep(
		`admin tags ${order} ${searched}`,
		() =>
			new Pager((token) => (searched ? searchTags(searched, token) : listSortedTags(order, token)))
	);
</script>

<PagedCollection pager={tags} label="Tags">
	{#snippet item(tag)}
		<a href={resolve('/admin/tags/[id]', { id: tag.id })}>{tag.name}</a>
		({formatNumber(tag.release_count)})
	{/snippet}
</PagedCollection>
